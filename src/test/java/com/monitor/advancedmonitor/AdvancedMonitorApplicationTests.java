package com.monitor.advancedmonitor;

import com.monitor.advancedmonitor.model.*;
import com.monitor.advancedmonitor.repository.*;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
class AdvancedMonitorApplicationTests {

	@Autowired
	private ClienteRepository clienteRepository;

	@Autowired
	private ServicioRepository servicioRepository;

	@Autowired
	private EquipoRepository equipoRepository;

	@Autowired
	private LogMonitoreoRepository logMonitoreoRepository;

	@Test
	@Transactional
	void testCrearYBuscarDatosDeMonitoreo() {
		// 1. Crear un Cliente usando constructor estándar
		Cliente cliente = new Cliente(
				"Daniel Claro Test", 
				"daniel.test@claro.com", 
				"+54911223344", 
				"Av. de Mayo 1234, CABA"
		);

		Cliente clienteGuardado = clienteRepository.save(cliente);
		assertThat(clienteGuardado.getId()).isNotNull();

		// 2. Crear y asociar un Servicio usando constructor estándar
		Servicio servicio = new Servicio(
				clienteGuardado, 
				TipoServicio.INTERNET, 
				EstadoServicio.ACTIVO, 
				300, 
				295
		);

		Servicio servicioGuardado = servicioRepository.save(servicio);
		assertThat(servicioGuardado.getId()).isNotNull();

		// 3. Crear y asociar un Equipo (ONT) usando constructor estándar
		Equipo equipo = new Equipo(
				clienteGuardado, 
				TipoEquipo.ONT, 
				"Huawei HG8245H", 
				"SN1234567890", 
				"00:25:96:FF:FE:12", 
				EstadoEquipo.ACTIVO, 
				LocalDate.now(), 
				LocalDateTime.now()
		);

		Equipo equipoGuardado = equipoRepository.save(equipo);
		assertThat(equipoGuardado.getId()).isNotNull();

		// 4. Crear un Log de Monitoreo usando constructor estándar
		LogMonitoreo log = new LogMonitoreo(
				equipoGuardado, 
				LocalDateTime.now(), 
				TipoEvento.PING_TIMEOUT, 
				EstadoEquipo.ACTIVO, 
				EstadoEquipo.OFFLINE, 
				"El ping simulado falló por tiempo de espera excedido."
		);

		LogMonitoreo logGuardado = logMonitoreoRepository.save(log);
		assertThat(logGuardado.getId()).isNotNull();

		// 5. Verificar las relaciones y la recuperación
		Optional<Cliente> clienteEncontrado = clienteRepository.findById(clienteGuardado.getId());
		assertThat(clienteEncontrado).isPresent();
		assertThat(clienteEncontrado.get().getNombre()).isEqualTo("Daniel Claro Test");

		Optional<Equipo> equipoEncontrado = equipoRepository.findBySerial("SN1234567890");
		assertThat(equipoEncontrado).isPresent();
		assertThat(equipoEncontrado.get().getMacAddress()).isEqualTo("00:25:96:FF:FE:12");

		var logsEquipo = logMonitoreoRepository.findByEquipoIdOrderByFechaHoraDesc(equipoGuardado.getId());
		assertThat(logsEquipo).hasSize(1);
		assertThat(logsEquipo.get(0).getEstadoNuevo()).isEqualTo(EstadoEquipo.OFFLINE);
	}
}
