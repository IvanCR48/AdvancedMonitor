package com.monitor.advancedmonitor.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

@Entity
@Table(name = "logs_monitoreo")
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class LogMonitoreo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "equipo_id", nullable = false)
    @JsonIgnoreProperties("logs")
    @NotNull(message = "El equipo es obligatorio")
    private Equipo equipo;

    @Column(name = "fecha_hora", nullable = false)
    @NotNull(message = "La fecha y hora del evento es obligatoria")
    private LocalDateTime fechaHora;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_evento", nullable = false)
    @NotNull(message = "El tipo de evento es obligatorio")
    private TipoEvento tipoEvento;

    @Enumerated(EnumType.STRING)
    @Column(name = "estado_anterior")
    private EstadoEquipo estadoAnterior;

    @Enumerated(EnumType.STRING)
    @Column(name = "estado_nuevo", nullable = false)
    @NotNull(message = "El estado nuevo es obligatorio")
    private EstadoEquipo estadoNuevo;

    @Column(length = 500)
    private String detalles;

    // Constructor vacío obligatorio
    public LogMonitoreo() {
    }

    // Constructor completo
    public LogMonitoreo(Equipo equipo, LocalDateTime fechaHora, TipoEvento tipoEvento, EstadoEquipo estadoAnterior, EstadoEquipo estadoNuevo, String detalles) {
        this.equipo = equipo;
        this.fechaHora = fechaHora;
        this.tipoEvento = tipoEvento;
        this.estadoAnterior = estadoAnterior;
        this.estadoNuevo = estadoNuevo;
        this.detalles = detalles;
    }

    // Getters y Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Equipo getEquipo() {
        return equipo;
    }

    public void setEquipo(Equipo equipo) {
        this.equipo = equipo;
    }

    public LocalDateTime getFechaHora() {
        return fechaHora;
    }

    public void setFechaHora(LocalDateTime fechaHora) {
        this.fechaHora = fechaHora;
    }

    public TipoEvento getTipoEvento() {
        return tipoEvento;
    }

    public void setTipoEvento(TipoEvento tipoEvento) {
        this.tipoEvento = tipoEvento;
    }

    public EstadoEquipo getEstadoAnterior() {
        return estadoAnterior;
    }

    public void setEstadoAnterior(EstadoEquipo estadoAnterior) {
        this.estadoAnterior = estadoAnterior;
    }

    public EstadoEquipo getEstadoNuevo() {
        return estadoNuevo;
    }

    public void setEstadoNuevo(EstadoEquipo estadoNuevo) {
        this.estadoNuevo = estadoNuevo;
    }

    public String getDetalles() {
        return detalles;
    }

    public void setDetalles(String detalles) {
        this.detalles = detalles;
    }
}
