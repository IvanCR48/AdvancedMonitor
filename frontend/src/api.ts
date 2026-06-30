const API_BASE_URL = 'http://localhost:8080/api';

export interface Cliente {
  id?: number;
  nombre: string;
  email: string;
  telefono?: string;
  direccion?: string;
  servicios?: Servicio[];
  equipos?: Equipo[];
}

export interface Servicio {
  id?: number;
  tipo: 'INTERNET' | 'TV' | 'TELEFONIA';
  estado: 'ACTIVO' | 'SUSPENDIDO' | 'CANCELADO';
  velocidadContratadaMbps: number;
  velocidadActualMbps?: number;
  equipo?: Equipo | null;
}

export interface Equipo {
  id?: number;
  cliente?: Cliente | null;
  tipo: 'ROUTER' | 'ONT' | 'DECODER' | 'MODEM';
  modelo: string;
  serial: string;
  macAddress: string;
  estado: 'ACTIVO' | 'FALLANDO' | 'OFFLINE' | 'REPARACION' | 'BODEGA' | 'ASIGNADO_TECNICO';
  fechaInstalacion?: string;
  ultimoChequeo?: string;
}

export interface LogMonitoreo {
  id: number;
  equipo: Equipo;
  fechaHora: string;
  tipoEvento: 'PING_TIMEOUT' | 'ALTO_PING' | 'RECUPERACION' | 'REINICIO';
  estadoAnterior?: 'ACTIVO' | 'FALLANDO' | 'OFFLINE' | 'REPARACION';
  estadoNuevo: 'ACTIVO' | 'FALLANDO' | 'OFFLINE' | 'REPARACION';
  detalles?: string;
}

export interface Ticket {
  id?: number;
  cliente: Cliente;
  equipo: Equipo;
  descripcion: string;
  estado: 'ABIERTO' | 'EN_PROCESO' | 'RESUELTO' | 'CERRADO';
  prioridad: 'BAJA' | 'MEDIA' | 'ALTA' | 'CRITICA';
  fechaCreacion?: string;
  fechaResolucion?: string | null;
}

export interface OrdenTrabajo {
  id?: number;
  ticket: Ticket;
  tecnico: string;
  equipoEntregado?: Equipo | null;
  fechaAsignacion?: string;
  fechaVisita?: string;
  estado: 'PENDIENTE' | 'EN_RUTA' | 'TRABAJANDO' | 'COMPLETADA' | 'CANCELADA';
  observaciones?: string;
}

export interface DashboardStats {
  totalClientes: number;
  totalEquipos: number;
  equiposPorEstado: Record<string, number>;
  equiposPorTipo: Record<string, number>;
  uptimePorcentaje: number;
  ultimosLogs: LogMonitoreo[];
  ticketsActivos: number;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || `Error ${response.status}: ${response.statusText}`);
  }

  if (response.status === 240 || response.status === 204) {
    return {} as T;
  }

  return response.json();
}

export const api = {
  // Dashboard
  getDashboardStats: () => request<DashboardStats>('/dashboard'),

  // Clientes
  getClientes: () => request<Cliente[]>('/clientes'),
  getCliente: (id: number) => request<Cliente>(`/clientes/${id}`),
  createCliente: (cliente: Cliente) => request<Cliente>('/clientes', {
    method: 'POST',
    body: JSON.stringify(cliente),
  }),
  updateCliente: (id: number, cliente: Cliente) => request<Cliente>(`/clientes/${id}`, {
    method: 'PUT',
    body: JSON.stringify(cliente),
  }),
  deleteCliente: (id: number) => request<void>(`/clientes/${id}`, {
    method: 'DELETE',
  }),

  // Equipos
  getEquipos: () => request<Equipo[]>('/equipos'),
  getEquipo: (id: number) => request<Equipo>(`/equipos/${id}`),
  createEquipo: (equipo: any) => request<Equipo>('/equipos', {
    method: 'POST',
    body: JSON.stringify(equipo),
  }),
  updateEquipo: (id: number, equipo: any) => request<Equipo>(`/equipos/${id}`, {
    method: 'PUT',
    body: JSON.stringify(equipo),
  }),
  deleteEquipo: (id: number) => request<void>(`/equipos/${id}`, {
    method: 'DELETE',
  }),
  checkEquipo: (id: number) => request<Equipo>(`/equipos/${id}/check`, {
    method: 'POST',
  }),

  // Logs
  getLogs: () => request<LogMonitoreo[]>('/logs'),
  getRecentLogs: () => request<LogMonitoreo[]>('/logs/recientes'),
  getLogsByEquipo: (equipoId: number) => request<LogMonitoreo[]>(`/logs/equipo/${equipoId}`),

  // Tickets
  getTickets: () => request<Ticket[]>('/tickets'),
  getTicket: (id: number) => request<Ticket>(`/tickets/${id}`),
  createTicket: (ticket: any) => request<Ticket>('/tickets', {
    method: 'POST',
    body: JSON.stringify(ticket),
  }),
  updateTicket: (id: number, ticket: any) => request<Ticket>(`/tickets/${id}`, {
    method: 'PUT',
    body: JSON.stringify(ticket),
  }),
  deleteTicket: (id: number) => request<void>(`/tickets/${id}`, {
    method: 'DELETE',
  }),

  // Ordenes de Trabajo
  getOrdenes: () => request<OrdenTrabajo[]>('/ordenes'),
  getOrden: (id: number) => request<OrdenTrabajo>(`/ordenes/${id}`),
  createOrden: (ot: any) => request<OrdenTrabajo>('/ordenes', {
    method: 'POST',
    body: JSON.stringify(ot),
  }),
  updateOrden: (id: number, ot: any) => request<OrdenTrabajo>(`/ordenes/${id}`, {
    method: 'PUT',
    body: JSON.stringify(ot),
  }),
  deleteOrden: (id: number) => request<void>(`/ordenes/${id}`, {
    method: 'DELETE',
  }),
};
