import React, { useEffect, useState } from 'react';
import { api, type Cliente } from '../api';
import { Plus, Edit2, Trash2, X, Search } from 'lucide-react';

export const Clientes: React.FC = () => {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Form/Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [telefono, setTelefono] = useState('');
  const [direccion, setDireccion] = useState('');

  const fetchClientes = async () => {
    try {
      const data = await api.getClientes();
      setClientes(data);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Error cargando los clientes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClientes();
  }, []);

  const openAddModal = () => {
    setEditingId(null);
    setNombre('');
    setEmail('');
    setTelefono('');
    setDireccion('');
    setIsModalOpen(true);
  };

  const openEditModal = (cliente: Cliente) => {
    setEditingId(cliente.id || null);
    setNombre(cliente.nombre);
    setEmail(cliente.email);
    setTelefono(cliente.telefono || '');
    setDireccion(cliente.direccion || '');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { nombre, email, telefono, direccion };

    try {
      if (editingId) {
        await api.updateCliente(editingId, payload);
      } else {
        await api.createCliente(payload);
      }
      setIsModalOpen(false);
      fetchClientes();
    } catch (err: any) {
      alert(err.message || 'Error guardando el cliente.');
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('¿Estás seguro de eliminar este cliente? Se eliminarán también todos sus servicios.')) {
      try {
        await api.deleteCliente(id);
        fetchClientes();
      } catch (err: any) {
        alert(err.message || 'Error eliminando el cliente.');
      }
    }
  };

  const filteredClientes = clientes.filter(
    (c) =>
      c.nombre.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3 className="section-title" style={{ margin: 0, borderBottom: 'none' }}>CLIENTES_DATABASE</h3>
        <button className="btn btn-primary" onClick={openAddModal}>
          <Plus size={14} />
          <span>NUEVO_CLIENTE</span>
        </button>
      </div>

      {/* Barra de Búsqueda */}
      <div style={{ position: 'relative', marginBottom: '20px', maxWidth: '300px' }}>
        <span style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }}>
          <Search size={14} />
        </span>
        <input
          type="text"
          className="form-control"
          placeholder="BUSCAR_CLIENTE..."
          style={{ paddingLeft: '35px' }}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div style={{ color: 'var(--text-secondary)' }}>CARGANDO_DATOS...</div>
      ) : error ? (
        <div style={{ color: 'var(--color-danger)' }}>{error}</div>
      ) : (
        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>NOMBRE</th>
                <th>EMAIL</th>
                <th>TELEFONO</th>
                <th>DIRECCION</th>
                <th>EQUIPOS</th>
                <th>ACCIONES</th>
              </tr>
            </thead>
            <tbody>
              {filteredClientes.length > 0 ? (
                filteredClientes.map((c) => (
                  <tr key={c.id}>
                    <td>{c.id}</td>
                    <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{c.nombre}</td>
                    <td>{c.email}</td>
                    <td>{c.telefono || 'N/A'}</td>
                    <td>{c.direccion || 'N/A'}</td>
                    <td>
                      <span className="badge active">
                        {(c.equipos && c.equipos.length) || 0} DEVIC(S)
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button className="btn btn-sm" onClick={() => openEditModal(c)}>
                          <Edit2 size={12} />
                        </button>
                        <button className="btn btn-sm btn-danger" onClick={() => handleDelete(c.id!)}>
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                    NO_CLIENTS_FOUND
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
                {editingId ? 'EDITAR_CLIENTE' : 'REGISTRAR_CLIENTE'}
              </span>
              <button className="btn btn-sm" onClick={() => setIsModalOpen(false)}>
                <X size={14} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Nombre Completo</label>
                <input
                  type="text"
                  className="form-control"
                  required
                  placeholder="Ej. Juan Pérez"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email Corporativo</label>
                <input
                  type="email"
                  className="form-control"
                  required
                  placeholder="juan@claro.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Teléfono de Contacto</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="+549..."
                  value={telefono}
                  onChange={(e) => setTelefono(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Dirección / Ubicación</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Calle Falsa 123"
                  value={direccion}
                  onChange={(e) => setDireccion(e.target.value)}
                />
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
    </div>
  );
};
