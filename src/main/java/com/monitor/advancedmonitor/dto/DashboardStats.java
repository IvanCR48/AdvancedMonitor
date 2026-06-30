package com.monitor.advancedmonitor.dto;

import com.monitor.advancedmonitor.model.LogMonitoreo;

import java.util.List;
import java.util.Map;

public class DashboardStats {
    private long totalClientes;
    private long totalEquipos;
    private Map<String, Long> equiposPorEstado;
    private Map<String, Long> equiposPorTipo;
    private double uptimePorcentaje;
    private List<LogMonitoreo> ultimosLogs;
    private long ticketsActivos;

    // Constructor vacío
    public DashboardStats() {
    }

    // Constructor completo
    public DashboardStats(long totalClientes, long totalEquipos, Map<String, Long> equiposPorEstado, Map<String, Long> equiposPorTipo, double uptimePorcentaje, List<LogMonitoreo> ultimosLogs, long ticketsActivos) {
        this.totalClientes = totalClientes;
        this.totalEquipos = totalEquipos;
        this.equiposPorEstado = equiposPorEstado;
        this.equiposPorTipo = equiposPorTipo;
        this.uptimePorcentaje = uptimePorcentaje;
        this.ultimosLogs = ultimosLogs;
        this.ticketsActivos = ticketsActivos;
    }

    // Getters y Setters
    public long getTotalClientes() {
        return totalClientes;
    }

    public void setTotalClientes(long totalClientes) {
        this.totalClientes = totalClientes;
    }

    public long getTotalEquipos() {
        return totalEquipos;
    }

    public void setTotalEquipos(long totalEquipos) {
        this.totalEquipos = totalEquipos;
    }

    public Map<String, Long> getEquiposPorEstado() {
        return equiposPorEstado;
    }

    public void setEquiposPorEstado(Map<String, Long> equiposPorEstado) {
        this.equiposPorEstado = equiposPorEstado;
    }

    public Map<String, Long> getEquiposPorTipo() {
        return equiposPorTipo;
    }

    public void setEquiposPorTipo(Map<String, Long> equiposPorTipo) {
        this.equiposPorTipo = equiposPorTipo;
    }

    public double getUptimePorcentaje() {
        return uptimePorcentaje;
    }

    public void setUptimePorcentaje(double uptimePorcentaje) {
        this.uptimePorcentaje = uptimePorcentaje;
    }

    public List<LogMonitoreo> getUltimosLogs() {
        return ultimosLogs;
    }

    public void setUltimosLogs(List<LogMonitoreo> ultimosLogs) {
        this.ultimosLogs = ultimosLogs;
    }

    public long getTicketsActivos() {
        return ticketsActivos;
    }

    public void setTicketsActivos(long ticketsActivos) {
        this.ticketsActivos = ticketsActivos;
    }
}
