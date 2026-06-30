package com.monitor.advancedmonitor.repository;

import com.monitor.advancedmonitor.model.EstadoOT;
import com.monitor.advancedmonitor.model.OrdenTrabajo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OrdenTrabajoRepository extends JpaRepository<OrdenTrabajo, Long> {
    List<OrdenTrabajo> findByEstado(EstadoOT estado);
    List<OrdenTrabajo> findByTecnicoContainingIgnoreCase(String tecnico);
}
