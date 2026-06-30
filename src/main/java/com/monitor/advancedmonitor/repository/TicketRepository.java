package com.monitor.advancedmonitor.repository;

import com.monitor.advancedmonitor.model.EstadoTicket;
import com.monitor.advancedmonitor.model.Ticket;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TicketRepository extends JpaRepository<Ticket, Long> {
    List<Ticket> findByEstado(EstadoTicket estado);
    List<Ticket> findByEquipoIdAndEstadoIn(Long equipoId, List<EstadoTicket> estados);
    List<Ticket> findByClienteId(Long clienteId);
    long countByEstadoIn(List<EstadoTicket> estados);
}
