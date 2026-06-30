package com.monitor.advancedmonitor.service;

import com.monitor.advancedmonitor.model.Equipo;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SimuladorService {

    private static final Logger log = LoggerFactory.getLogger(SimuladorService.class);
    
    private final EquipoService equipoService;

    @Autowired
    public SimuladorService(EquipoService equipoService) {
        this.equipoService = equipoService;
    }

    /**
     * Tarea programada que corre cada 30 segundos (30000 ms) en segundo plano.
     * Simula el ping de red para todos los equipos registrados.
     */
    @Scheduled(fixedRate = 30000)
    public void ejecutarMonitoreoAutomatico() {
        log.info("Simulador de Red: Iniciando ciclo automático de verificación...");
        
        List<Equipo> todosLosEquipos = equipoService.findAll();
        
        if (todosLosEquipos.isEmpty()) {
            log.info("Simulador de Red: No hay equipos registrados en la base de datos para monitorear.");
            return;
        }

        int chequeados = 0;
        for (Equipo equipo : todosLosEquipos) {
            try {
                equipoService.checkStatus(equipo.getId());
                chequeados++;
            } catch (Exception e) {
                log.error("Simulador de Red: Error al verificar equipo con ID {}: {}", equipo.getId(), e.getMessage());
            }
        }
        
        log.info("Simulador de Red: Ciclo finalizado. Se verificaron {} equipos con éxito.", chequeados);
    }
}
