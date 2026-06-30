package com.monitor.advancedmonitor.controller;

import com.monitor.advancedmonitor.model.OrdenTrabajo;
import com.monitor.advancedmonitor.service.OrdenTrabajoService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ordenes")
public class OrdenTrabajoController {

    private final OrdenTrabajoService ordenTrabajoService;

    @Autowired
    public OrdenTrabajoController(OrdenTrabajoService ordenTrabajoService) {
        this.ordenTrabajoService = ordenTrabajoService;
    }

    @GetMapping
    public List<OrdenTrabajo> getAllOrdenes() {
        return ordenTrabajoService.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<OrdenTrabajo> getOrdenById(@PathVariable Long id) {
        return ResponseEntity.ok(ordenTrabajoService.findById(id));
    }

    @PostMapping
    public ResponseEntity<OrdenTrabajo> createOrden(@Valid @RequestBody OrdenTrabajo ot) {
        OrdenTrabajo nuevaOt = ordenTrabajoService.save(ot);
        return ResponseEntity.status(HttpStatus.CREATED).body(nuevaOt);
    }

    @PutMapping("/{id}")
    public ResponseEntity<OrdenTrabajo> updateOrden(@PathVariable Long id, @Valid @RequestBody OrdenTrabajo details) {
        return ResponseEntity.ok(ordenTrabajoService.update(id, details));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteOrden(@PathVariable Long id) {
        ordenTrabajoService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
