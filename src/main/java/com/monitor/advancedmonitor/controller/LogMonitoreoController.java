package com.monitor.advancedmonitor.controller;

import com.monitor.advancedmonitor.model.LogMonitoreo;
import com.monitor.advancedmonitor.repository.LogMonitoreoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/logs")
public class LogMonitoreoController {

    private final LogMonitoreoRepository logMonitoreoRepository;

    @Autowired
    public LogMonitoreoController(LogMonitoreoRepository logMonitoreoRepository) {
        this.logMonitoreoRepository = logMonitoreoRepository;
    }

    @GetMapping
    public List<LogMonitoreo> getAllLogs() {
        return logMonitoreoRepository.findAll();
    }

    @GetMapping("/equipo/{equipoId}")
    public List<LogMonitoreo> getLogsByEquipo(@PathVariable Long equipoId) {
        return logMonitoreoRepository.findByEquipoIdOrderByFechaHoraDesc(equipoId);
    }

    @GetMapping("/recientes")
    public List<LogMonitoreo> getRecientes() {
        return logMonitoreoRepository.findFirst10ByOrderByFechaHoraDesc();
    }
}
