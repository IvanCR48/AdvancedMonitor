package com.monitor.advancedmonitor.service;

import com.monitor.advancedmonitor.model.*;
import com.monitor.advancedmonitor.repository.EquipoRepository;
import com.monitor.advancedmonitor.repository.LogMonitoreoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Random;

@Service
public class EquipoService {

    private final EquipoRepository equipoRepository;
    private final LogMonitoreoRepository logMonitoreoRepository;
    private final TicketService ticketService;
    private final Random random = new Random();

    @Autowired
    public EquipoService(EquipoRepository equipoRepository, LogMonitoreoRepository logMonitoreoRepository, TicketService ticketService) {
        this.equipoRepository = equipoRepository;
        this.logMonitoreoRepository = logMonitoreoRepository;
        this.ticketService = ticketService;
    }

    @Transactional(readOnly = true)
    public List<Equipo> findAll() {
        return equipoRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Equipo findById(Long id) {
        return equipoRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Equipo no encontrado con ID: " + id));
    }

    @Transactional
    public Equipo save(Equipo equipo) {
        if (equipoRepository.findBySerial(equipo.getSerial()).isPresent()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El número de serie ya está registrado.");
        }
        if (equipoRepository.findByMacAddress(equipo.getMacAddress()).isPresent()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La dirección MAC ya está registrada.");
        }
        if (equipo.getEstado() == null) {
            equipo.setEstado(EstadoEquipo.ACTIVO);
        }
        return equipoRepository.save(equipo);
    }

    @Transactional
    public Equipo update(Long id, Equipo details) {
        Equipo equipo = findById(id);

        // Validar serial único
        if (!equipo.getSerial().equalsIgnoreCase(details.getSerial()) &&
                equipoRepository.findBySerial(details.getSerial()).isPresent()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El número de serie ya está registrado.");
        }

        // Validar mac único
        if (!equipo.getMacAddress().equalsIgnoreCase(details.getMacAddress()) &&
                equipoRepository.findByMacAddress(details.getMacAddress()).isPresent()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La dirección MAC ya está registrada.");
        }

        equipo.setTipo(details.getTipo());
        equipo.setModelo(details.getModelo());
        equipo.setSerial(details.getSerial());
        equipo.setMacAddress(details.getMacAddress());
        equipo.setEstado(details.getEstado());
        equipo.setCliente(details.getCliente());
        equipo.setFechaInstalacion(details.getFechaInstalacion());

        return equipoRepository.save(equipo);
    }

    @Transactional
    public void delete(Long id) {
        Equipo equipo = findById(id);
        equipoRepository.delete(equipo);
    }

    @Transactional
    public Equipo checkStatus(Long id) {
        Equipo equipo = findById(id);
        
        EstadoEquipo estadoAnterior = equipo.getEstado();
        EstadoEquipo estadoNuevo;
        
        // Simular ping
        double chance = random.nextDouble();
        String detalleLog;
        TipoEvento tipoEvento;

        if (chance < 0.85) {
            estadoNuevo = EstadoEquipo.ACTIVO;
            tipoEvento = TipoEvento.RECUPERACION;
            detalleLog = "Ping exitoso. Latencia promedio: " + (15 + random.nextInt(40)) + "ms. Paquetes perdidos: 0%.";
        } else if (chance < 0.93) {
            estadoNuevo = EstadoEquipo.FALLANDO;
            tipoEvento = TipoEvento.ALTO_PING;
            detalleLog = "Latencia alta detectada. Promedio: " + (200 + random.nextInt(150)) + "ms. Paquetes perdidos: 10%.";
        } else {
            estadoNuevo = EstadoEquipo.OFFLINE;
            tipoEvento = TipoEvento.PING_TIMEOUT;
            detalleLog = "Ping fallido. Tiempo de espera agotado (Timeout). Paquetes perdidos: 100%.";
        }

        equipo.setEstado(estadoNuevo);
        equipo.setUltimoChequeo(LocalDateTime.now());
        Equipo equipoActualizado = equipoRepository.save(equipo);

        if (estadoAnterior != estadoNuevo || estadoNuevo != EstadoEquipo.ACTIVO) {
            LogMonitoreo log = new LogMonitoreo(
                    equipoActualizado,
                    LocalDateTime.now(),
                    tipoEvento,
                    estadoAnterior,
                    estadoNuevo,
                    detalleLog
            );
            logMonitoreoRepository.save(log);
        }

        // --- AUTOMATIZACION NOC: TICKETS DE SOPORTE ---
        if (estadoNuevo == EstadoEquipo.OFFLINE) {
            ticketService.abrirTicketAutomatico(equipoActualizado);
        } else if (estadoNuevo == EstadoEquipo.ACTIVO) {
            ticketService.resolverTicketAutomatico(equipoActualizado);
        }

        return equipoActualizado;
    }
}
