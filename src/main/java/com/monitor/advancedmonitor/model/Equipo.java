package com.monitor.advancedmonitor.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "equipos")
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Equipo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cliente_id")
    @JsonIgnoreProperties({"servicios", "equipos"})
    private Cliente cliente;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @NotNull(message = "El tipo de equipo es obligatorio")
    private TipoEquipo tipo;

    @NotBlank(message = "El modelo es obligatorio")
    @Column(nullable = false)
    private String modelo;

    @NotBlank(message = "El número de serie es obligatorio")
    @Column(nullable = false, unique = true)
    private String serial;

    @NotBlank(message = "La dirección MAC es obligatoria")
    @Column(name = "mac_address", nullable = false, unique = true)
    private String macAddress;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @NotNull(message = "El estado del equipo es obligatorio")
    private EstadoEquipo estado;

    @Column(name = "fecha_instalacion")
    private LocalDate fechaInstalacion;

    @Column(name = "ultimo_chequeo")
    private LocalDateTime ultimoChequeo;

    @OneToMany(mappedBy = "equipo", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnoreProperties("equipo")
    private List<LogMonitoreo> logs = new ArrayList<>();

    // Constructor vacío obligatorio
    public Equipo() {
    }

    // Constructor completo
    public Equipo(Cliente cliente, TipoEquipo tipo, String modelo, String serial, String macAddress, EstadoEquipo estado, LocalDate fechaInstalacion, LocalDateTime ultimoChequeo) {
        this.cliente = cliente;
        this.tipo = tipo;
        this.modelo = modelo;
        this.serial = serial;
        this.macAddress = macAddress;
        this.estado = estado;
        this.fechaInstalacion = fechaInstalacion;
        this.ultimoChequeo = ultimoChequeo;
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

    public TipoEquipo getTipo() {
        return tipo;
    }

    public void setTipo(TipoEquipo tipo) {
        this.tipo = tipo;
    }

    public String getModelo() {
        return modelo;
    }

    public void setModelo(String modelo) {
        this.modelo = modelo;
    }

    public String getSerial() {
        return serial;
    }

    public void setSerial(String serial) {
        this.serial = serial;
    }

    public String getMacAddress() {
        return macAddress;
    }

    public void setMacAddress(String macAddress) {
        this.macAddress = macAddress;
    }

    public EstadoEquipo getEstado() {
        return estado;
    }

    public void setEstado(EstadoEquipo estado) {
        this.estado = estado;
    }

    public LocalDate getFechaInstalacion() {
        return fechaInstalacion;
    }

    public void setFechaInstalacion(LocalDate fechaInstalacion) {
        this.fechaInstalacion = fechaInstalacion;
    }

    public LocalDateTime getUltimoChequeo() {
        return ultimoChequeo;
    }

    public void setUltimoChequeo(LocalDateTime ultimoChequeo) {
        this.ultimoChequeo = ultimoChequeo;
    }

    public List<LogMonitoreo> getLogs() {
        return logs;
    }

    public void setLogs(List<LogMonitoreo> logs) {
        this.logs = logs;
    }
}
