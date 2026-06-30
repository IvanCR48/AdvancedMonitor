package com.monitor.advancedmonitor.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

@Entity
@Table(name = "ordenes_trabajo")
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class OrdenTrabajo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ticket_id", nullable = false)
    @JsonIgnoreProperties("logs")
    @NotNull(message = "El ticket asociado es obligatorio")
    private Ticket ticket;

    @NotBlank(message = "El nombre del técnico asignado es obligatorio")
    @Column(nullable = false)
    private String tecnico;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "equipo_entregado_id")
    @JsonIgnoreProperties("logs")
    private Equipo equipoEntregado; // Equipo de bodega asignado para llevar e instalar

    @Column(name = "fecha_asignacion", nullable = false)
    private LocalDateTime fechaAsignacion = LocalDateTime.now();

    @Column(name = "fecha_visita")
    private LocalDateTime fechaVisita;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @NotNull(message = "El estado de la orden de trabajo es obligatorio")
    private EstadoOT estado;

    @Column(length = 1000)
    private String observaciones;

    // Constructor vacío
    public OrdenTrabajo() {
    }

    // Constructor completo
    public OrdenTrabajo(Ticket ticket, String tecnico, Equipo equipoEntregado, LocalDateTime fechaAsignacion, LocalDateTime fechaVisita, EstadoOT estado, String observaciones) {
        this.ticket = ticket;
        this.tecnico = tecnico;
        this.equipoEntregado = equipoEntregado;
        this.fechaAsignacion = fechaAsignacion;
        this.fechaVisita = fechaVisita;
        this.estado = estado;
        this.observaciones = observaciones;
    }

    // Getters y Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Ticket getTicket() {
        return ticket;
    }

    public void setTicket(Ticket ticket) {
        this.ticket = ticket;
    }

    public String getTecnico() {
        return tecnico;
    }

    public void setTecnico(String tecnico) {
        this.tecnico = tecnico;
    }

    public Equipo getEquipoEntregado() {
        return equipoEntregado;
    }

    public void setEquipoEntregado(Equipo equipoEntregado) {
        this.equipoEntregado = equipoEntregado;
    }

    public LocalDateTime getFechaAsignacion() {
        return fechaAsignacion;
    }

    public void setFechaAsignacion(LocalDateTime fechaAsignacion) {
        this.fechaAsignacion = fechaAsignacion;
    }

    public LocalDateTime getFechaVisita() {
        return fechaVisita;
    }

    public void setFechaVisita(LocalDateTime fechaVisita) {
        this.fechaVisita = fechaVisita;
    }

    public EstadoOT getEstado() {
        return estado;
    }

    public void setEstado(EstadoOT estado) {
        this.estado = estado;
    }

    public String getObservaciones() {
        return observaciones;
    }

    public void setObservaciones(String observaciones) {
        this.observaciones = observaciones;
    }
}
