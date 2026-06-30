package com.monitor.advancedmonitor.service;

import com.monitor.advancedmonitor.model.*;
import com.monitor.advancedmonitor.repository.TicketRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

@Service
public class TicketService {

    private static final Logger log = LoggerFactory.getLogger(TicketService.class);

    private final TicketRepository ticketRepository;

    @Autowired
    public TicketService(TicketRepository ticketRepository) {
        this.ticketRepository = ticketRepository;
    }

    @Transactional(readOnly = true)
    public List<Ticket> findAll() {
        return ticketRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Ticket findById(Long id) {
        return ticketRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ticket no encontrado con ID: " + id));
    }

    @Transactional
    public Ticket save(Ticket ticket) {
        if (ticket.getFechaCreacion() == null) {
            ticket.setFechaCreacion(LocalDateTime.now());
        }
        if (ticket.getEstado() == null) {
            ticket.setEstado(EstadoTicket.ABIERTO);
        }
        return ticketRepository.save(ticket);
    }

    @Transactional
    public Ticket update(Long id, Ticket details) {
        Ticket ticket = findById(id);

        ticket.setEstado(details.getEstado());
        ticket.setPrioridad(details.getPrioridad());
        ticket.setDescripcion(details.getDescripcion());

        if (details.getEstado() == EstadoTicket.RESUELTO || details.getEstado() == EstadoTicket.CERRADO) {
            if (ticket.getFechaResolucion() == null) {
                ticket.setFechaResolucion(LocalDateTime.now());
            }
        } else {
            ticket.setFechaResolucion(null);
        }

        return ticketRepository.save(ticket);
    }

    @Transactional
    public void delete(Long id) {
        Ticket ticket = findById(id);
        ticketRepository.delete(ticket);
    }

    /**
     * Abre automáticamente un ticket si el equipo pasa a Offline y no posee incidencias activas.
     */
    @Transactional
    public void abrirTicketAutomatico(Equipo equipo) {
        if (equipo.getCliente() == null) {
            log.info("Simulador NOC: El equipo {} se cayó, pero está en bodega/stock. No se abre ticket de cliente.", equipo.getSerial());
            return;
        }

        List<Ticket> activos = ticketRepository.findByEquipoIdAndEstadoIn(
                equipo.getId(), 
                Arrays.asList(EstadoTicket.ABIERTO, EstadoTicket.EN_PROCESO)
        );

        if (!activos.isEmpty()) {
            log.info("Simulador NOC: El equipo {} ya tiene un ticket activo de soporte (ID: {}). Evitando duplicado.", equipo.getSerial(), activos.get(0).getId());
            return;
        }

        PrioridadTicket prioridad = (equipo.getTipo() == TipoEquipo.ONT || equipo.getTipo() == TipoEquipo.ROUTER) 
                ? PrioridadTicket.CRITICA 
                : PrioridadTicket.ALTA;

        String descripcion = String.format(
                "INCIDENCIA_NOC: Caída automática detectada. El dispositivo de tipo %s (Modelo: %s, Serial: %s, MAC: %s) ha dejado de responder a las pruebas de ping recurrentes del NOC.",
                equipo.getTipo(), equipo.getModelo(), equipo.getSerial(), equipo.getMacAddress()
        );

        Ticket nuevoTicket = new Ticket(
                equipo.getCliente(), 
                equipo, 
                descripcion, 
                EstadoTicket.ABIERTO, 
                prioridad, 
                LocalDateTime.now()
        );

        Ticket guardado = ticketRepository.save(nuevoTicket);
        log.warn("Simulador NOC: Ticket de Soporte AUTO-ABIERTO con ID {} para el equipo {}", guardado.getId(), equipo.getSerial());
    }

    /**
     * Resuelve automáticamente los tickets activos de un equipo cuando éste vuelve a estar Activo.
     */
    @Transactional
    public void resolverTicketAutomatico(Equipo equipo) {
        List<Ticket> activos = ticketRepository.findByEquipoIdAndEstadoIn(
                equipo.getId(), 
                Arrays.asList(EstadoTicket.ABIERTO, EstadoTicket.EN_PROCESO)
        );

        if (activos.isEmpty()) {
            return;
        }

        for (Ticket ticket : activos) {
            ticket.setEstado(EstadoTicket.RESUELTO);
            ticket.setFechaResolucion(LocalDateTime.now());
            ticket.setDescripcion(ticket.getDescripcion() + "\n\n[SISTEMA_MONITOR: Resuelto automáticamente - Conexión de red restablecida y ping validado].");
            ticketRepository.save(ticket);
            log.info("Simulador NOC: Ticket ID {} AUTO-RESUELTO debido a recuperación del equipo {}", ticket.getId(), equipo.getSerial());
        }
    }
}
