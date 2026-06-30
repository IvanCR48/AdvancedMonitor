package com.monitor.advancedmonitor.repository;

import com.monitor.advancedmonitor.model.LogMonitoreo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LogMonitoreoRepository extends JpaRepository<LogMonitoreo, Long> {
    List<LogMonitoreo> findByEquipoIdOrderByFechaHoraDesc(Long equipoId);
    List<LogMonitoreo> findFirst10ByOrderByFechaHoraDesc();
}
