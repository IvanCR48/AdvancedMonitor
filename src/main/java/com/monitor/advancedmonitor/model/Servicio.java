package com.monitor.advancedmonitor.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;

@Entity
@Table(name = "servicios")
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Servicio {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cliente_id", nullable = false)
    @JsonIgnoreProperties({"servicios", "equipos"})
    @NotNull(message = "El cliente es obligatorio")
    private Cliente cliente;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @NotNull(message = "El tipo de servicio es obligatorio")
    private TipoServicio tipo;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @NotNull(message = "El estado del servicio es obligatorio")
    private EstadoServicio estado;

    @Column(name = "velocidad_contratada_mbps", nullable = false)
    @NotNull(message = "La velocidad contratada es obligatoria")
    private Integer velocidadContratadaMbps;

    @Column(name = "velocidad_actual_mbps")
    private Integer velocidadActualMbps;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "equipo_id")
    @JsonIgnoreProperties("logs")
    private Equipo equipo;

    // Constructor vacío obligatorio
    public Servicio() {
    }

    // Constructor completo
    public Servicio(Cliente cliente, TipoServicio tipo, EstadoServicio estado, Integer velocidadContratadaMbps, Integer velocidadActualMbps) {
        this.cliente = cliente;
        this.tipo = tipo;
        this.estado = estado;
        this.velocidadContratadaMbps = velocidadContratadaMbps;
        this.velocidadActualMbps = velocidadActualMbps;
    }

    public Servicio(Cliente cliente, TipoServicio tipo, EstadoServicio estado, Integer velocidadContratadaMbps, Integer velocidadActualMbps, Equipo equipo) {
        this.cliente = cliente;
        this.tipo = tipo;
        this.estado = estado;
        this.velocidadContratadaMbps = velocidadContratadaMbps;
        this.velocidadActualMbps = velocidadActualMbps;
        this.equipo = equipo;
    }

    // Getters y Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Cliente getCliente() {
        return cliente;
    }

    public void setCliente(Cliente cliente) {
        this.cliente = cliente;
    }

    public TipoServicio getTipo() {
        return tipo;
    }

    public void setTipo(TipoServicio tipo) {
        this.tipo = tipo;
    }

    public EstadoServicio getEstado() {
        return estado;
    }

    public void setEstado(EstadoServicio estado) {
        this.estado = estado;
    }

    public Integer getVelocidadContratadaMbps() {
        return velocidadContratadaMbps;
    }

    public void setVelocidadContratadaMbps(Integer velocidadContratadaMbps) {
        this.velocidadContratadaMbps = velocidadContratadaMbps;
    }

    public Integer getVelocidadActualMbps() {
        return velocidadActualMbps;
    }

    public void setVelocidadActualMbps(Integer velocidadActualMbps) {
        this.velocidadActualMbps = velocidadActualMbps;
    }

    public Equipo getEquipo() {
        return equipo;
    }

    public void setEquipo(Equipo equipo) {
        this.equipo = equipo;
    }
}
