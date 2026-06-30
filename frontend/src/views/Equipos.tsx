import React, { useEffect, useState } from 'react';
import { api, type Equipo, type Cliente } from '../api';
import { Plus, Edit2, Trash2, X, RefreshCw } from 'lucide-react';

export const Equipos: React.FC = () => {
  const [equipos, setEquipos] = useState<Equipo[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(true);
  const [pingingId, setPingingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Form states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [tipo, setTipo] = useState<'ROUTER' | 'ONT' | 'DECODER' | 'MODEM'>('ROUTER');
  const [modelo, setModelo] = useState('');
  const [serial, setSerial] = useState('');
  const [macAddress, setMacAddress] = useState('');
  const [estado, setEstado] = useState<'ACTIVO' | 'FALLANDO' | 'OFFLINE' | 'REPARACION' | 'BODEGA' | 'ASIGNADO_TECNICO'>('BODEGA');
  const [clienteId, setClienteId] = useState<string>('');
  const [fechaInstalacion, setFechaInstalacion] = useState('');

  const fetchData = async () => {
    try {
      const [equiposData, clientesData] = await Promise.all([
        api.getEquipos(),
        api.getClientes(),
      ]);
      setEquipos(equiposData);
      setClientes(clientesData);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Error cargando datos del sistema.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openAddModal = () => {
    setEditingId(null);
    setTipo('ROUTER');
    setModelo('');
    setSerial('');
    setMacAddress('');
    setEstado('BODEGA');
    setClienteId('');
    setFechaInstalacion(new Date().toISOString().split('T')[0]);
    setIsModalOpen(true);
  };

  const openEditModal = (equipo: Equipo) => {
    setEditingId(equipo.id || null);
    setTipo(equipo.tipo);
    setModelo(equipo.modelo);
    setSerial(equipo.serial);
    setMacAddress(equipo.macAddress);
    setEstado(equipo.estado);
    setClienteId(equipo.cliente?.id ? String(equipo.cliente.id) : '');
    setFechaInstalacion(equipo.fechaInstalacion || '');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Encontrar objeto Cliente si se seleccionó uno
    const selectedCliente = clienteId ? clientes.find(c => String(c.id) === clienteId) : null;

    const payload = {
      tipo,
      modelo,
      serial,
      macAddress,
      estado,
      cliente: selectedCliente,
      fechaInstalacion: fechaInstalacion || null,
    };

    try {
      if (editingId) {
        await api.updateEquipo(editingId, payload);
      } else {
        await api.createEquipo(payload);
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err: any) {
      alert(err.message || 'Error guardando el dispositivo.');
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('¿Deseas dar de baja y eliminar este dispositivo de la red?')) {
      try {
        await api.deleteEquipo(id);
        fetchData();
      } catch (err: any) {
        alert(err.message || 'Error eliminando el dispositivo.');
      }
    }
  };

  const triggerPing = async (id: number) => {
    setPingingId(id);
    try {
      const updated = await api.checkEquipo(id);
      // Actualizar solo ese equipo en el estado
      setEquipos(prev => prev.map(e => e.id === id ? updated : e));
    } catch (err: any) {
      alert(err.message || 'Error de ping.');
    } finally {
      setPingingId(null);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3 className="section-title" style={{ margin: 0, borderBottom: 'none' }}>DISPOSITIVOS_DE_RED</h3>
        <button className="btn btn-primary" onClick={openAddModal}>
          <Plus size={14} />
          <span>PROVISIONAR_EQUIPO</span>
        </button>
      </div>

      {loading ? (
        <div style={{ color: 'var(--text-secondary)' }}>CARGANDO_DISPOSITIVOS...</div>
      ) : error ? (
        <div style={{ color: 'var(--color-danger)' }}>{error}</div>
      ) : (
        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>TIPO</th>
                <th>MODELO</th>
                <th>SERIAL_NUMBER</th>
                <th>MAC_ADDRESS</th>
                <th>ASIGNADO_A</th>
                <th>STATUS_LED</th>
                <th>ULTIMO_PING</th>
                <th>ACCIONES</th>
              </tr>
            </thead>
            <tbody>
              {equipos.length > 0 ? (
                equipos.map((e) => {
                  const badgeClass = 
                    e.estado === 'ACTIVO' ? 'active' : 
                    e.estado === 'FALLANDO' ? 'warning' : 
                    e.estado === 'OFFLINE' ? 'danger' : 
                    e.estado === 'REPARACION' ? 'reparacion' : 
                    e.estado === 'BODEGA' ? 'bodega' : 
                    'asignado_tecnico';
                  return (
                    <tr key={e.id}>
                      <td>{e.tipo}</td>
                      <td style={{ color: 'var(--text-primary)' }}>{e.modelo}</td>
                      <td>{e.serial}</td>
                      <td style={{ color: 'var(--text-secondary)' }}>{e.macAddress}</td>
                      <td>
                        {e.cliente ? (
                          <span style={{ color: 'var(--color-primary)' }}>{e.cliente.nombre}</span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)' }}>[STOCK_BODEGA]</span>
                        )}
                      </td>
                      <td>
                        <span className={`ping-pulse ${e.estado.toLowerCase()}`}>
                          <span className={`badge ${badgeClass}`}>{e.estado}</span>
                        </span>
                      </td>
                      <td style={{ fontSize: '12px' }}>
                        {e.ultimoChequeo ? new Date(e.ultimoChequeo).toLocaleTimeString() : 'NUNCA'}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            className="btn btn-sm"
                            title="Gatillar Ping Manual"
                            onClick={() => triggerPing(e.id!)}
                            disabled={pingingId === e.id}
                          >
                            <RefreshCw size={12} className={pingingId === e.id ? 'spin-anim' : ''} />
                            {pingingId === e.id ? 'PINGING...' : 'PING'}
                          </button>
                          <button className="btn btn-sm" onClick={() => openEditModal(e)}>
                            <Edit2 size={12} />
                          </button>
                          <button className="btn btn-sm btn-danger" onClick={() => handleDelete(e.id!)}>
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                    NO_ACTIVE_DEVICES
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
              <span className="modal-title">
                {editingId ? 'EDITAR_EQUIPO' : 'PROVISIONAR_NUEVO_EQUIPO'}
              </span>
              <button className="btn btn-sm" onClick={() => setIsModalOpen(false)}>
                <X size={14} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Tipo de Dispositivo</label>
                <select
                  className="form-control"
                  value={tipo}
                  onChange={(e) => setTipo(e.target.value as any)}
                >
                  <option value="ROUTER">ROUTER (CPE)</option>
                  <option value="ONT">ONT (FIBRA OPTICA)</option>
                  <option value="DECODER">DECODER (TV)</option>
                  <option value="MODEM">MODEM</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Modelo / Marca</label>
                <input
                  type="text"
                  className="form-control"
                  required
                  placeholder="Ej. Huawei HG8245H"
                  value={modelo}
                  onChange={(e) => setModelo(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Número de Serie (Serial)</label>
                <input
                  type="text"
                  className="form-control"
                  required
                  placeholder="Ej. SN9876543210"
                  value={serial}
                  onChange={(e) => setSerial(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Dirección MAC (macAddress)</label>
                <input
                  type="text"
                  className="form-control"
                  required
                  placeholder="Ej. AA:BB:CC:DD:EE:FF"
                  value={macAddress}
                  onChange={(e) => setMacAddress(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Asignar a Cliente</label>
                <select
                  className="form-control"
                  value={clienteId}
                  onChange={(e) => setClienteId(e.target.value)}
                >
                  <option value="">-- EN BODEGA / SIN ASIGNAR --</option>
                  {clientes.map(c => (
                    <option key={c.id} value={c.id}>{c.nombre} ({c.email})</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Fecha de Instalación</label>
                <input
                  type="date"
                  className="form-control"
                  value={fechaInstalacion}
                  onChange={(e) => setFechaInstalacion(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Estado del Dispositivo</label>
                <select
                  className="form-control"
                  value={estado}
                  onChange={(e) => setEstado(e.target.value as any)}
                >
                  <option value="BODEGA">BODEGA (STOCK)</option>
                  <option value="ASIGNADO_TECNICO">ASIGNADO A TECNICO</option>
                  <option value="ACTIVO">ACTIVO (ONLINE)</option>
                  <option value="FALLANDO">FALLANDO (DEGRADADO)</option>
                  <option value="OFFLINE">OFFLINE (CAIDO)</option>
                  <option value="REPARACION">REPARACION (MANTENIMIENTO)</option>
                </select>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn" onClick={() => setIsModalOpen(false)}>
                  CANCELAR
                </button>
                <button type="submit" className="btn btn-primary">
                  GUARDAR
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Estilos locales para animación de rotación del ping */}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .spin-anim {
          animation: spin 1.5s linear infinite;
        }
      `}</style>
    </div>
  );
};
