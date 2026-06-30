package com.monitor.advancedmonitor.service;

import com.monitor.advancedmonitor.model.Cliente;
import com.monitor.advancedmonitor.repository.ClienteRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class ClienteService {

    private final ClienteRepository clienteRepository;

    @Autowired
    public ClienteService(ClienteRepository clienteRepository) {
        this.clienteRepository = clienteRepository;
    }

    @Transactional(readOnly = true)
    public List<Cliente> findAll() {
        return clienteRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Cliente findById(Long id) {
        return clienteRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Cliente no encontrado con ID: " + id));
    }

    @Transactional
    public Cliente save(Cliente cliente) {
        if (clienteRepository.findAll().stream().anyMatch(c -> c.getEmail().equalsIgnoreCase(cliente.getEmail()))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El email ya está registrado.");
        }
        return clienteRepository.save(cliente);
    }

    @Transactional
    public Cliente update(Long id, Cliente details) {
        Cliente cliente = findById(id);
        
        // Validar unicidad de email si cambia
        if (!cliente.getEmail().equalsIgnoreCase(details.getEmail()) &&
                clienteRepository.findAll().stream().anyMatch(c -> c.getEmail().equalsIgnoreCase(details.getEmail()))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El nuevo email ya está registrado.");
        }

        cliente.setNombre(details.getNombre());
        cliente.setEmail(details.getEmail());
        cliente.setTelefono(details.getTelefono());
        cliente.setDireccion(details.getDireccion());

        return clienteRepository.save(cliente);
    }

    @Transactional
    public void delete(Long id) {
        Cliente cliente = findById(id);
        clienteRepository.delete(cliente);
    }
}
