import React, { useEffect, useState } from 'react';
import { api, type DashboardStats } from '../api';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { Server, Users, Percent, ShieldAlert } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    try {
      const data = await api.getDashboardStats();
      setStats(data);
      setError(null);
    } catch (err: any) {
      console.error(err);
      setError('Fallo al conectar con la API del Servidor (¿está encendido el backend?).');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    // Auto-refresh cada 10 segundos para ver las simulaciones en tiempo real
    const interval = setInterval(fetchStats, 10000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return <div style={{ color: 'var(--text-secondary)' }}>CARGANDO METRICAS DEL SISTEMA...</div>;
  }

  if (error || !stats) {
    return (
      <div className="panel-card danger" style={{ padding: '30px' }}>
        <h3 className="card-title" style={{ color: 'var(--color-danger)' }}>ALERT: CONNECTION_FAILURE</h3>
        <p style={{ color: 'var(--text-primary)', marginBottom: '15px' }}>{error}</p>
        <button className="btn" onClick={() => { setLoading(true); fetchStats(); }}>REINTENTAR CONEXION</button>
      </div>
    );
  }

  const stateData = [
    { name: 'ACTIVO', value: stats.equiposPorEstado.ACTIVO || 0, color: '#39d353' },
    { name: 'FALLANDO', value: stats.equiposPorEstado.FALLANDO || 0, color: '#f0883e' },
    { name: 'OFFLINE', value: stats.equiposPorEstado.OFFLINE || 0, color: '#f85149' },
    { name: 'REPARACION', value: stats.equiposPorEstado.REPARACION || 0, color: '#bc8cff' },
  ].filter(d => d.value > 0);

  const typeData = Object.entries(stats.equiposPorTipo).map(([key, val]) => ({
    name: key,
    cantidad: val,
  }));

  const offlineCount = stats.equiposPorEstado.OFFLINE || 0;

  return (
    <div>
      {/* Grid de Métricas */}
      <div className="metrics-grid">
        <div className="panel-card primary">
          <div className="card-title" style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>TOTAL_CLIENTES</span>
            <Users size={14} color="var(--color-primary)" />
          </div>
          <div className="card-value">{stats.totalClientes}</div>
          <div className="card-subtitle">SUSCRIPTORES_ACTIVOS</div>
        </div>

        <div className="panel-card primary">
          <div className="card-title" style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>TOTAL_EQUIPOS</span>
            <Server size={14} color="var(--color-primary)" />
          </div>
          <div className="card-value">{stats.totalEquipos}</div>
          <div className="card-subtitle">ONTs_Y_ROUTERS_REGISTRADOS</div>
        </div>

        <div className="panel-card success">
          <div className="card-title" style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>UPTIME_RED</span>
            <Percent size={14} color="var(--color-success)" />
          </div>
          <div className="card-value">{stats.uptimePorcentaje}%</div>
          <div className="card-subtitle">OBJETIVO: &gt;99.50%</div>
        </div>

        <div className={`panel-card ${offlineCount > 0 ? 'danger' : 'primary'}`}>
          <div className="card-title" style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>DISPOSITIVOS_OFFLINE</span>
            <ShieldAlert size={14} color={offlineCount > 0 ? 'var(--color-danger)' : 'var(--text-secondary)'} />
          </div>
          <div className="card-value" style={{ color: offlineCount > 0 ? 'var(--color-danger)' : 'inherit' }}>
            {offlineCount}
          </div>
          <div className="card-subtitle">REQUIEREN_ATENCION</div>
        </div>

        <div className={`panel-card ${stats.ticketsActivos > 0 ? 'danger' : 'primary'}`}>
          <div className="card-title" style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>TICKETS_ACTIVOS</span>
            <ShieldAlert size={14} color={stats.ticketsActivos > 0 ? 'var(--color-danger)' : 'var(--text-secondary)'} />
          </div>
          <div className="card-value" style={{ color: stats.ticketsActivos > 0 ? 'var(--color-danger)' : 'inherit' }}>
            {stats.ticketsActivos}
          </div>
          <div className="card-subtitle">INCIDENCIAS_SOPORTE_NOC</div>
        </div>
      </div>

      {/* Fila de Gráficos y Logs */}
      <div className="dashboard-row">
        {/* Gráficos */}
        <div className="panel-card" style={{ minHeight: '350px' }}>
          <h3 className="section-title">RED_ESTADISTICAS</h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', flexGrow: 1, minHeight: '220px' }}>
            {/* Gráfico de torta de estados */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '10px' }}>ESTADO_EQUIPOS</span>
              {stateData.length > 0 ? (
                <div style={{ width: '100%', height: '120px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={stateData}
                        cx="50%"
                        cy="50%"
                        innerRadius={30}
                        outerRadius={45}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {stateData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>SIN_DATOS</div>
              )}
              {/* Leyenda */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '10px', justifyContent: 'center' }}>
                {stateData.map((d, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '10px' }}>
                    <span style={{ width: '8px', height: '8px', backgroundColor: d.color, display: 'inline-block' }}></span>
                    <span>{d.name}: {d.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Gráfico de barras de tipos */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '10px' }}>CANTIDAD_POR_TIPO</span>
              {typeData.length > 0 ? (
                <div style={{ width: '100%', height: '140px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={typeData} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
                      <XAxis dataKey="name" tick={{ fill: 'var(--text-secondary)', fontSize: 9 }} axisLine={{ stroke: 'var(--border-color)' }} />
                      <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 9 }} axisLine={{ stroke: 'var(--border-color)' }} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', fontFamily: 'var(--font-mono)', fontSize: 11 }}
                        labelStyle={{ color: 'var(--text-secondary)' }}
                      />
                      <Bar dataKey="cantidad" fill="var(--color-primary)" radius={0} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>SIN_DATOS</div>
              )}
            </div>
          </div>
        </div>

        {/* Historial de Logs Recientes */}
        <div className="panel-card" style={{ display: 'flex', flexDirection: 'column' }}>
          <h3 className="section-title">LOGS_MONITOREO_ALERTAS</h3>
          <div style={{ flexGrow: 1, overflowY: 'auto', maxHeight: '280px' }}>
            {stats.ultimosLogs.length > 0 ? (
              stats.ultimosLogs.map((log) => {
                const badgeClass = log.estadoNuevo === 'ACTIVO' ? 'active' : log.estadoNuevo === 'FALLANDO' ? 'warning' : log.estadoNuevo === 'OFFLINE' ? 'danger' : 'info';
                return (
                  <div key={log.id} className="log-item">
                    <div className="log-meta">
                      <span>{log.equipo?.tipo || 'UNKNOWN'} - {log.equipo?.serial || 'N/A'}</span>
                      <span>{new Date(log.fechaHora).toLocaleTimeString()}</span>
                    </div>
                    <div className="log-desc" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span className={`badge ${badgeClass}`}>{log.estadoNuevo}</span>
                      <span>{log.tipoEvento}</span>
                    </div>
                    <div className="log-details">{log.detalles}</div>
                  </div>
                );
              })
            ) : (
              <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '12px' }}>
                MONITOR_LOG_EMPTY - NO_RECENT_ALERTS
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
