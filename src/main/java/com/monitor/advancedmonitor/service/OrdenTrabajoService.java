package com.monitor.advancedmonitor.service;

import com.monitor.advancedmonitor.model.*;
import com.monitor.advancedmonitor.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class OrdenTrabajoService {

    private static final Logger log = LoggerFactory.getLogger(OrdenTrabajoService.class);

    private final OrdenTrabajoRepository ordenTrabajoRepository;
    private final TicketRepository ticketRepository;
    private final EquipoRepository equipoRepository;

    @Autowired
    public OrdenTrabajoService(
            OrdenTrabajoRepository ordenTrabajoRepository, 
            TicketRepository ticketRepository, 
            EquipoRepository equipoRepository
    ) {
        this.ordenTrabajoRepository = ordenTrabajoRepository;
        this.ticketRepository = ticketRepository;
        this.equipoRepository = equipoRepository;
    }

    @Transactional(readOnly = true)
    public List<OrdenTrabajo> findAll() {
        return ordenTrabajoRepository.findAll();
    }

    @Transactional(readOnly = true)
    public OrdenTrabajo findById(Long id) {
        return ordenTrabajoRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Orden de Trabajo no encontrada con ID: " + id));
    }

    @Transactional
    public OrdenTrabajo save(OrdenTrabajo ot) {
        if (ot.getFechaAsignacion() == null) {
            ot.setFechaAsignacion(LocalDateTime.now());
        }
        if (ot.getEstado() == null) {
            ot.setEstado(EstadoOT.PENDIENTE);
        }

        // Recuperar y actualizar el ticket asociado
        Ticket ticket = ticketRepository.findById(ot.getTicket().getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "El ticket asociado no existe"));
        
        // Al despachar una OT, el ticket pasa a EN_PROCESO
        ticket.setEstado(EstadoTicket.EN_PROCESO);
        ticketRepository.save(ticket);
        ot.setTicket(ticket);

        // Si se asigna un equipo de Bodega
        if (ot.getEquipoEntregado() != null) {
            Equipo equipo = equipoRepository.findById(ot.getEquipoEntregado().getId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "El equipo de bodega seleccionado no existe"));
            
            // Transicionar el equipo a ASIGNADO_TECNICO
            equipo.setEstado(EstadoEquipo.ASIGNADO_TECNICO);
            equipoRepository.save(equipo);
            ot.setEquipoEntregado(equipo);
        }

        return ordenTrabajoRepository.save(ot);
    }

    @Transactional
    public OrdenTrabajo update(Long id, OrdenTrabajo details) {
        OrdenTrabajo ot = findById(id);
        EstadoOT estadoAnterior = ot.getEstado();
        EstadoOT estadoNuevo = details.getEstado();

        ot.setEstado(estadoNuevo);
        ot.setTecnico(details.getTecnico());
        ot.setObservaciones(details.getObservaciones());
        if (details.getFechaVisita() != null) {
            ot.setFechaVisita(details.getFechaVisita());
        }

        // Lógica de transición al completar la Orden de Trabajo
        if (estadoNuevo == EstadoOT.COMPLETADA && estadoAnterior != EstadoOT.COMPLETADA) {
            Ticket ticket = ot.getTicket();
            
            // 1. Resolver el Ticket asociado
            ticket.setEstado(EstadoTicket.RESUELTO);
            ticket.setFechaResolucion(LocalDateTime.now());
            ticket.setDescripcion(ticket.getDescripcion() + "\n\n[OT #" + ot.getId() + " COMPLETADA: Trabajo finalizado por el técnico " + ot.getTecnico() + "].");
            ticketRepository.save(ticket);

            // 2. Si se entregó un equipo nuevo (reemplazo o instalación)
            if (ot.getEquipoEntregado() != null) {
                Equipo equipoNuevo = ot.getEquipoEntregado();
                
                // Si había un equipo viejo reportado en el ticket, retirarlo y mandarlo a reparación
                Equipo equipoViejo = ticket.getEquipo();
                if (equipoViejo != null && !equipoViejo.getId().equals(equipoNuevo.getId())) {
                    equipoViejo.setCliente(null);
                    equipoViejo.setEstado(EstadoEquipo.REPARACION);
                    equipoRepository.save(equipoViejo);
                    log.info("OT Logística: El equipo viejo {} fue retirado del cliente y enviado a REPARACION.", equipoViejo.getSerial());
                }

                // Instalar el nuevo equipo en el cliente
                equipoNuevo.setCliente(ticket.getCliente());
                equipoNuevo.setEstado(EstadoEquipo.ACTIVO);
                equipoNuevo.setUltimoChequeo(LocalDateTime.now());
                equipoRepository.save(equipoNuevo);
                log.info("OT Logística: El equipo nuevo {} fue instalado exitosamente para el cliente {}.", equipoNuevo.getSerial(), ticket.getCliente().getNombre());
            } else {
                // Si no se entregó equipo nuevo, asumimos que se reparó el equipo existente físicamente
                Equipo equipoExistente = ticket.getEquipo();
                if (equipoExistente != null) {
                    equipoExistente.setEstado(EstadoEquipo.ACTIVO);
                    equipoExistente.setUltimoChequeo(LocalDateTime.now());
                    equipoRepository.save(equipoExistente);
                }
            }
        } 
        
        // Lógica de cancelación
        else if (estadoNuevo == EstadoOT.CANCELADA && estadoAnterior != EstadoOT.CANCELADA) {
            // Si tenía un equipo asignado, regresarlo a Bodega
            if (ot.getEquipoEntregado() != null) {
                Equipo equipo = ot.getEquipoEntregado();
                equipo.setEstado(EstadoEquipo.BODEGA);
                equipoRepository.save(equipo);
                log.info("OT Logística: OT cancelada, equipo {} regresado a BODEGA.", equipo.getSerial());
            }
        }

        return ordenTrabajoRepository.save(ot);
    }

    @Transactional
    public void delete(Long id) {
        OrdenTrabajo ot = findById(id);
        
        // Si se elimina y estaba pendiente o en ruta, devolver el equipo a Bodega
        if (ot.getEstado() != EstadoOT.COMPLETADA && ot.getEquipoEntregado() != null) {
            Equipo equipo = ot.getEquipoEntregado();
            equipo.setEstado(EstadoEquipo.BODEGA);
            equipoRepository.save(equipo);
        }

        ordenTrabajoRepository.delete(ot);
    }
}
