import React, { useEffect, useState } from 'react';
import { api, type OrdenTrabajo } from '../api';
import { Check, Search, XCircle } from 'lucide-react';

export const OrdenesTrabajo: React.FC = () => {
  const [ordenes, setOrdenes] = useState<OrdenTrabajo[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterEstado, setFilterEstado] = useState<string>('TODOS');
  const [error, setError] = useState<string | null>(null);

  const fetchOrdenes = async () => {
    try {
      const data = await api.getOrdenes();
      setOrdenes(data);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Error cargando órdenes de trabajo.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrdenes();
  }, []);

  const handleUpdateStatus = async (ot: OrdenTrabajo, nuevoEstado: 'PENDIENTE' | 'EN_RUTA' | 'TRABAJANDO' | 'COMPLETADA' | 'CANCELADA') => {
    let observacionesPrompt = ot.observaciones || '';
    
    if (nuevoEstado === 'COMPLETADA') {
      const notes = prompt('Ingrese observaciones finales de resolución del técnico:', 'Trabajo finalizado e instalado exitosamente.');
      if (notes === null) return; // Cancelled prompt
      observacionesPrompt = notes;
    } else if (nuevoEstado === 'CANCELADA') {
      const notes = prompt('Ingrese motivo de cancelación de la orden:', 'Cliente ausente / Cancelado por operador.');
      if (notes === null) return;
      observacionesPrompt = notes;
    }

    const payload = {
      ...ot,
      estado: nuevoEstado,
      observaciones: observacionesPrompt
    };

    try {
      await api.updateOrden(ot.id!, payload);
      fetchOrdenes();
    } catch (err: any) {
      alert(err.message || 'Error actualizando orden de trabajo.');
    }
  };

  const filteredOrdenes = ordenes.filter(o => {
    const matchesSearch = 
      o.tecnico.toLowerCase().includes(search.toLowerCase()) ||
      o.ticket.cliente.nombre.toLowerCase().includes(search.toLowerCase()) ||
      (o.equipoEntregado?.serial || '').toLowerCase().includes(search.toLowerCase()) ||
      (o.observaciones || '').toLowerCase().includes(search.toLowerCase());

    const matchesEstado = filterEstado === 'TODOS' || o.estado === filterEstado;

    return matchesSearch && matchesEstado;
  });

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3 className="section-title" style={{ margin: 0, borderBottom: 'none' }}>LOGISTICA_ORDENES_TRABAJO</h3>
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
            placeholder="BUSCAR_POR_TECNICO_O_CLIENTE..."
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
            style={{ width: '220px' }}
          >
            <option value="TODOS">ESTADO: TODOS</option>
            <option value="PENDIENTE">ESTADO: PENDIENTE</option>
            <option value="EN_RUTA">ESTADO: EN RUTA</option>
            <option value="TRABAJANDO">ESTADO: TRABAJANDO</option>
            <option value="COMPLETADA">ESTADO: COMPLETADA</option>
            <option value="CANCELADA">ESTADO: CANCELADA</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div style={{ color: 'var(--text-secondary)' }}>CARGANDO_ORDENES...</div>
      ) : error ? (
        <div style={{ color: 'var(--color-danger)' }}>{error}</div>
      ) : (
        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>OT_ID</th>
                <th>TICKET_ID</th>
                <th>TECNICO_DE_CAMPO</th>
                <th>CLIENTE_FINAL</th>
                <th>EQUIPO_A_ENTREGAR</th>
                <th>ESTADO</th>
                <th>ASIGNADO</th>
                <th>FECHA_VISITA</th>
                <th>OBSERVACIONES</th>
                <th>ACCIONES</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrdenes.length > 0 ? (
                filteredOrdenes.map((o) => {
                  const estadoClass = o.estado === 'PENDIENTE' ? 'info' : o.estado === 'EN_RUTA' ? 'warning' : o.estado === 'TRABAJANDO' ? 'warning' : o.estado === 'COMPLETADA' ? 'active' : 'danger';

                  return (
                    <tr key={o.id}>
                      <td style={{ fontWeight: 'bold' }}>OT-#{o.id}</td>
                      <td>
                        <span style={{ fontStyle: 'italic', color: 'var(--text-secondary)' }}>Ticket #{o.ticket.id}</span>
                      </td>
                      <td style={{ color: 'var(--color-primary)', fontWeight: 'bold' }}>{o.tecnico}</td>
                      <td>{o.ticket.cliente.nombre}</td>
                      <td>
                        {o.equipoEntregado ? (
                          <span style={{ fontSize: '12px' }}>
                            {o.equipoEntregado.tipo} ({o.equipoEntregado.serial})
                          </span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>Sin Hardware Swap</span>
                        )}
                      </td>
                      <td>
                        <span className={`badge ${estadoClass}`}>{o.estado}</span>
                      </td>
                      <td style={{ fontSize: '11px' }}>
                        {new Date(o.fechaAsignacion!).toLocaleString()}
                      </td>
                      <td style={{ fontSize: '11px' }}>
                        {o.fechaVisita ? new Date(o.fechaVisita).toLocaleString() : 'N/A'}
                      </td>
                      <td style={{ fontSize: '12px', maxWidth: '200px', whiteSpace: 'normal', wordBreak: 'break-word' }}>
                        {o.observaciones || <span style={{ color: 'var(--text-muted)' }}>Ninguna</span>}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '5px' }}>
                          {o.estado === 'PENDIENTE' && (
                            <button
                              className="btn btn-sm"
                              onClick={() => handleUpdateStatus(o, 'EN_RUTA')}
                            >
                              DESPACHAR RUTA
                            </button>
                          )}
                          {o.estado === 'EN_RUTA' && (
                            <button
                              className="btn btn-sm"
                              onClick={() => handleUpdateStatus(o, 'TRABAJANDO')}
                            >
                              INICIAR TRABAJO
                            </button>
                          )}
                          {(o.estado === 'PENDIENTE' || o.estado === 'EN_RUTA' || o.estado === 'TRABAJANDO') && (
                            <>
                              <button
                                className="btn btn-sm btn-success"
                                onClick={() => handleUpdateStatus(o, 'COMPLETADA')}
                                style={{ color: 'var(--color-success)', borderColor: 'rgba(57, 211, 83, 0.4)' }}
                              >
                                <Check size={11} /> COMPLETADA
                              </button>
                              <button
                                className="btn btn-sm"
                                onClick={() => handleUpdateStatus(o, 'CANCELADA')}
                                style={{ color: 'var(--color-danger)', borderColor: 'rgba(248, 81, 73, 0.4)' }}
                              >
                                <XCircle size={11} /> CANCELAR
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={10} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                    NO_WORK_ORDERS_FOUND
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
