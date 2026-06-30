package com.monitor.advancedmonitor.service;

import com.monitor.advancedmonitor.dto.DashboardStats;
import com.monitor.advancedmonitor.model.Equipo;
import com.monitor.advancedmonitor.model.EstadoEquipo;
import com.monitor.advancedmonitor.model.EstadoTicket;
import com.monitor.advancedmonitor.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    private final ClienteRepository clienteRepository;
    private final EquipoRepository equipoRepository;
    private final LogMonitoreoRepository logMonitoreoRepository;
    private final TicketRepository ticketRepository;

    @Autowired
    public DashboardService(ClienteRepository clienteRepository, EquipoRepository equipoRepository, LogMonitoreoRepository logMonitoreoRepository, TicketRepository ticketRepository) {
        this.clienteRepository = clienteRepository;
        this.equipoRepository = equipoRepository;
        this.logMonitoreoRepository = logMonitoreoRepository;
        this.ticketRepository = ticketRepository;
    }

    @Transactional(readOnly = true)
    public DashboardStats getStats() {
        long totalClientes = clienteRepository.count();
        List<Equipo> todosLosEquipos = equipoRepository.findAll();
        long totalEquipos = todosLosEquipos.size();

        // Agrupar por estado
        Map<String, Long> porEstado = todosLosEquipos.stream()
                .collect(Collectors.groupingBy(e -> e.getEstado().name(), Collectors.counting()));

        // Asegurar que todos los estados aparezcan en el mapa (incluso con valor 0)
        for (EstadoEquipo estado : EstadoEquipo.values()) {
            porEstado.putIfAbsent(estado.name(), 0L);
        }

        // Agrupar por tipo de equipo
        Map<String, Long> porTipo = todosLosEquipos.stream()
                .collect(Collectors.groupingBy(e -> e.getTipo().name(), Collectors.counting()));

        // Calcular Uptime (Activos / Total)
        double uptime = 100.0;
        if (totalEquipos > 0) {
            long activos = porEstado.getOrDefault(EstadoEquipo.ACTIVO.name(), 0L);
            uptime = ((double) activos / totalEquipos) * 100.0;
            // Redondear a 2 decimales
            uptime = Math.round(uptime * 100.0) / 100.0;
        }

        // Obtener últimas 10 alertas
        var ultimosLogs = logMonitoreoRepository.findFirst10ByOrderByFechaHoraDesc();

        // Contar tickets activos (ABIERTO y EN_PROCESO)
        long ticketsActivos = ticketRepository.countByEstadoIn(Arrays.asList(EstadoTicket.ABIERTO, EstadoTicket.EN_PROCESO));

        return new DashboardStats(
                totalClientes,
                totalEquipos,
                porEstado,
                porTipo,
                uptime,
                ultimosLogs,
                ticketsActivos
        );
    }
}
