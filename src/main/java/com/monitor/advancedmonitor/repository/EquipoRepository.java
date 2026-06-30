package com.monitor.advancedmonitor.repository;

import com.monitor.advancedmonitor.model.Equipo;
import com.monitor.advancedmonitor.model.EstadoEquipo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EquipoRepository extends JpaRepository<Equipo, Long> {
    Optional<Equipo> findBySerial(String serial);
    Optional<Equipo> findByMacAddress(String macAddress);
    List<Equipo> findByEstado(EstadoEquipo estado);
}
