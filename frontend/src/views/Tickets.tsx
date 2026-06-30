import React, { useEffect, useState } from 'react';
import { api, type Ticket, type Cliente, type Equipo } from '../api';
import { Plus, Check, X, Search, Wrench } from 'lucide-react';

export const Tickets: React.FC = () => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [bodegaEquipos, setBodegaEquipos] = useState<Equipo[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterEstado, setFilterEstado] = useState<string>('TODOS');
  const [error, setError] = useState<string | null>(null);

  // Form states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [clienteId, setClienteId] = useState<string>('');
  const [equipoId, setEquipoId] = useState<string>('');
  const [descripcion, setDescripcion] = useState('');
  const [prioridad, setPrioridad] = useState<'BAJA' | 'MEDIA' | 'ALTA' | 'CRITICA'>('ALTA');

  // Dispatch states
  const [isDispatchModalOpen, setIsDispatchModalOpen] = useState(false);
  const [selectedTicketForDispatch, setSelectedTicketForDispatch] = useState<Ticket | null>(null);
  const [tecnico, setTecnico] = useState('');
  const [fechaVisita, setFechaVisita] = useState('');
  const [equipoBodegaId, setEquipoBodegaId] = useState('');
  const [observacionesOt, setObservacionesOt] = useState('');

  const fetchData = async () => {
    try {
      const [ticketsData, clientesData, equiposData] = await Promise.all([
        api.getTickets(),
        api.getClientes(),
        api.getEquipos()
      ]);
      setTickets(ticketsData);
      setClientes(clientesData);
      setBodegaEquipos(equiposData.filter(eq => eq.estado === 'BODEGA'));
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Error cargando incidencias.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openDispatchModal = (ticket: Ticket) => {
    setSelectedTicketForDispatch(ticket);
    setTecnico('');
    setFechaVisita('');
    setEquipoBodegaId('');
    setObservacionesOt('');
    setIsDispatchModalOpen(true);
  };

  const handleDispatchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicketForDispatch) return;

    const selectedBodegaEquipo = bodegaEquipos.find(eq => String(eq.id) === equipoBodegaId);

    const payload = {
      ticket: selectedTicketForDispatch,
      tecnico,
      equipoEntregado: selectedBodegaEquipo || null,
      fechaVisita: fechaVisita ? new Date(fechaVisita).toISOString() : null,
      estado: 'PENDIENTE',
      observaciones: observacionesOt
    };

    try {
      await api.createOrden(payload);
      setIsDispatchModalOpen(false);
      fetchData();
      alert(`Técnico ${tecnico} despachado con éxito.`);
    } catch (err: any) {
      alert(err.message || 'Error despachando técnico.');
    }
  };

  const openAddModal = () => {
    setClienteId('');
    setEquipoId('');
    setDescripcion('');
    setPrioridad('ALTA');
    setIsModalOpen(true);
  };

  const handleClienteChange = (id: string) => {
    setClienteId(id);
    setEquipoId(''); // Reset equipo
  };

  // Filtrar equipos del cliente seleccionado
  const selectedCliente = clientes.find(c => String(c.id) === clienteId);
  const clienteEquipos = selectedCliente?.equipos || [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const selectedEquipo = clienteEquipos.find(eq => String(eq.id) === equipoId);
    if (!selectedCliente || !selectedEquipo) {
      alert('Debes seleccionar un cliente y un equipo válido.');
      return;
    }

    const payload = {
      cliente: selectedCliente,
      equipo: selectedEquipo,
      descripcion,
      estado: 'ABIERTO',
      prioridad,
      fechaCreacion: new Date().toISOString()
    };

    try {
      await api.createTicket(payload);
      setIsModalOpen(false);
      fetchData();
    } catch (err: any) {
      alert(err.message || 'Error abriendo ticket.');
    }
  };

  const handleStatusChange = async (ticket: Ticket, nuevoEstado: 'ABIERTO' | 'EN_PROCESO' | 'RESUELTO' | 'CERRADO') => {
    const payload = {
      ...ticket,
      estado: nuevoEstado
    };

    try {
      await api.updateTicket(ticket.id!, payload);
      fetchData();
    } catch (err: any) {
      alert(err.message || 'Error actualizando ticket.');
    }
  };

  const filteredTickets = tickets.filter(t => {
    const matchesSearch = 
      t.cliente.nombre.toLowerCase().includes(search.toLowerCase()) ||
      t.equipo.serial.toLowerCase().includes(search.toLowerCase()) ||
      t.descripcion.toLowerCase().includes(search.toLowerCase());

    const matchesEstado = filterEstado === 'TODOS' || t.estado === filterEstado;

    return matchesSearch && matchesEstado;
  });

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3 className="section-title" style={{ margin: 0, borderBottom: 'none' }}>TICKETS_DE_SOPORTE</h3>
        <button className="btn btn-primary" onClick={openAddModal}>
          <Plus size={14} />
          <span>LEVANTAR_TICKET</span>
        </button>
      </div>

      {/* Filtros y búsqueda */}
      <div style={{ display: 'flex', gap: '20px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', width: '300px' }}>
          <span style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }}>
            <Search size={14} />
          </span>
          <input
            type="text"
            className="form-control"
            placeholder="BUSCAR_TICKET..."
            style={{ paddingLeft: '35px' }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div>
          <select
            className="form-control"
            value={filterEstado}
            onChange={(e) => setFilterEstado(e.target.value)}
            style={{ width: '200px' }}
          >
            <option value="TODOS">ESTADO: TODOS</option>
            <option value="ABIERTO">ESTADO: ABIERTO</option>
            <option value="EN_PROCESO">ESTADO: EN PROCESO</option>
            <option value="RESUELTO">ESTADO: RESUELTO</option>
            <option value="CERRADO">ESTADO: CERRADO</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div style={{ color: 'var(--text-secondary)' }}>CARGANDO_TICKETS...</div>
      ) : error ? (
        <div style={{ color: 'var(--color-danger)' }}>{error}</div>
      ) : (
        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>TICKET_ID</th>
                <th>CLIENTE</th>
                <th>EQUIPO_AFECTADO</th>
                <th>PRIORIDAD</th>
                <th>ESTADO</th>
                <th>DETALLES_FALLA</th>
                <th>CREADO</th>
                <th>ACCIONES</th>
              </tr>
            </thead>
            <tbody>
              {filteredTickets.length > 0 ? (
                filteredTickets.map((t) => {
                  const estadoClass = t.estado === 'ABIERTO' ? 'danger' : t.estado === 'EN_PROCESO' ? 'warning' : t.estado === 'RESUELTO' ? 'active' : 'info';
                  const prioridadClass = t.prioridad === 'CRITICA' ? 'badge danger' : t.prioridad === 'ALTA' ? 'badge warning' : t.prioridad === 'MEDIA' ? 'badge info' : 'badge';

                  return (
                    <tr key={t.id}>
                      <td style={{ fontWeight: 'bold' }}>#{t.id}</td>
                      <td>
                        <span style={{ color: 'var(--color-primary)' }}>{t.cliente.nombre}</span>
                      </td>
                      <td>{t.equipo.tipo} ({t.equipo.serial})</td>
                      <td>
                        <span className={prioridadClass}>{t.prioridad}</span>
                      </td>
                      <td>
                        <span className={`badge ${estadoClass}`}>{t.estado}</span>
                      </td>
                      <td style={{ fontSize: '12px', maxWidth: '300px', whiteSpace: 'normal', wordBreak: 'break-word' }}>
                        {t.descripcion}
                      </td>
                      <td style={{ fontSize: '11px' }}>
                        {new Date(t.fechaCreacion!).toLocaleString()}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '5px' }}>
                          {(t.estado === 'ABIERTO' || t.estado === 'EN_PROCESO') && (
                            <button
                              className="btn btn-sm"
                              onClick={() => openDispatchModal(t)}
                              title="Despachar Técnico"
                              style={{ color: 'var(--color-primary)', borderColor: 'rgba(0, 210, 255, 0.4)' }}
                            >
                              <Wrench size={11} /> DESPACHAR
                            </button>
                          )}
                          {(t.estado === 'ABIERTO' || t.estado === 'EN_PROCESO') && (
                            <button
                              className="btn btn-sm btn-success"
                              onClick={() => handleStatusChange(t, 'RESUELTO')}
                              title="Marcar como Resuelto"
                              style={{ color: 'var(--color-success)', borderColor: 'rgba(57, 211, 83, 0.4)' }}
                            >
                              <Check size={11} /> RESOLVER
                            </button>
                          )}
                          {t.estado === 'RESUELTO' && (
                            <button
                              className="btn btn-sm"
                              onClick={() => handleStatusChange(t, 'CERRADO')}
                              title="Cerrar Incidencia"
                            >
                              CERRAR
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                    NO_TICKETS_FOUND
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Form */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <span className="modal-title">LEVANTAR NUEVA INCIDENCIA</span>
              <button className="btn btn-sm" onClick={() => setIsModalOpen(false)}>
                <X size={14} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Seleccionar Cliente</label>
                <select
                  className="form-control"
                  required
                  value={clienteId}
                  onChange={(e) => handleClienteChange(e.target.value)}
                >
                  <option value="">-- SELECCIONE CLIENTE --</option>
                  {clientes.map(c => (
                    <option key={c.id} value={c.id}>{c.nombre} ({c.email})</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Seleccionar Equipo Afectado</label>
                <select
                  className="form-control"
                  required
                  disabled={!clienteId || clienteEquipos.length === 0}
                  value={equipoId}
                  onChange={(e) => setEquipoId(e.target.value)}
                >
                  <option value="">
                    {!clienteId 
                      ? '-- SELECCIONE PRIMERO UN CLIENTE --' 
                      : clienteEquipos.length === 0 
                        ? '-- SIN EQUIPOS ASIGNADOS --' 
                        : '-- SELECCIONE DISPOSITIVO --'}
                  </option>
                  {clienteEquipos.map(eq => (
                    <option key={eq.id} value={eq.id}>{eq.tipo} - {eq.modelo} ({eq.serial})</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Prioridad de Atención</label>
                <select
                  className="form-control"
                  value={prioridad}
                  onChange={(e) => setPrioridad(e.target.value as any)}
                >
                  <option value="BAJA">BAJA</option>
                  <option value="MEDIA">MEDIA</option>
                  <option value="ALTA">ALTA</option>
                  <option value="CRITICA">CRÍTICA (INTERRUPCIÓN TOTAL)</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Descripción de la Falla / Síntomas</label>
                <textarea
                  className="form-control"
                  required
                  rows={4}
                  placeholder="Ej. El cliente reporta que la luz PON de la ONT parpadea en rojo y no tiene acceso a internet."
                  style={{ resize: 'vertical' }}
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn" onClick={() => setIsModalOpen(false)}>
                  CANCELAR
                </button>
                <button type="submit" className="btn btn-primary">
                  ABRIR TICKET
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Dispatch Technician Modal */}
      {isDispatchModalOpen && selectedTicketForDispatch && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <span className="modal-title">DESPACHO DE ORDEN DE TRABAJO (TICKET #{selectedTicketForDispatch.id})</span>
              <button className="btn btn-sm" onClick={() => setIsDispatchModalOpen(false)}>
                <X size={14} />
              </button>
            </div>
            <form onSubmit={handleDispatchSubmit}>
              <div className="form-group">
                <label className="form-label">Cliente Afectado</label>
                <input
                  type="text"
                  className="form-control"
                  disabled
                  value={`${selectedTicketForDispatch.cliente.nombre} (${selectedTicketForDispatch.cliente.direccion})`}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Equipo Fallido Reportado</label>
                <input
                  type="text"
                  className="form-control"
                  disabled
                  value={`${selectedTicketForDispatch.equipo.tipo} - Modelo: ${selectedTicketForDispatch.equipo.modelo} (Serial: ${selectedTicketForDispatch.equipo.serial})`}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Técnico de Campo Asignado</label>
                <input
                  type="text"
                  className="form-control"
                  required
                  placeholder="Ej. Juan Pérez - Claro Soporte HFC"
                  value={tecnico}
                  onChange={(e) => setTecnico(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Fecha y Hora Programada de Visita</label>
                <input
                  type="datetime-local"
                  className="form-control"
                  required
                  value={fechaVisita}
                  onChange={(e) => setFechaVisita(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Equipo de Reemplazo (Desde Bodega - Opcional)</label>
                <select
                  className="form-control"
                  value={equipoBodegaId}
                  onChange={(e) => setEquipoBodegaId(e.target.value)}
                >
                  <option value="">-- SIN REEMPLAZO (SOLO AJUSTE/REPARACION FISICA) --</option>
                  {bodegaEquipos
                    .filter(eq => eq.tipo === selectedTicketForDispatch.equipo.tipo) // Recomendar mismo tipo!
                    .map(eq => (
                      <option key={eq.id} value={eq.id}>
                        {eq.tipo} - {eq.modelo} (Serial: {eq.serial})
                      </option>
                    ))}
                </select>
                <small style={{ color: 'var(--text-muted)', fontSize: '11px', marginTop: '4px', display: 'block' }}>
                  Solo se listan equipos en estado 'BODEGA' del mismo tipo ({selectedTicketForDispatch.equipo.tipo}).
                </small>
              </div>

              <div className="form-group">
                <label className="form-label">Instrucciones y Observaciones para el Técnico</label>
                <textarea
                  className="form-control"
                  rows={3}
                  placeholder="Ej. Llevar ONT de repuesto. El cliente indica que no hay luz PON activa."
                  style={{ resize: 'vertical' }}
                  value={observacionesOt}
                  onChange={(e) => setObservacionesOt(e.target.value)}
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn" onClick={() => setIsDispatchModalOpen(false)}>
                  CANCELAR
                </button>
                <button type="submit" className="btn btn-primary">
                  CREAR ORDEN & DESPACHAR
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
