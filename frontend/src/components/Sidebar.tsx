import React from 'react';
import { Activity, Users, ShieldAlert, Cpu, AlertCircle, Wrench } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <Activity size={20} color="#00d2ff" />
        <span className="sidebar-logo">NOC_MONITOR</span>
      </div>
      <ul className="sidebar-menu">
        <li
          className={`sidebar-item ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          <ShieldAlert size={16} />
          <span>DASHBOARD</span>
        </li>
        <li
          className={`sidebar-item ${activeTab === 'equipos' ? 'active' : ''}`}
          onClick={() => setActiveTab('equipos')}
        >
          <Cpu size={16} />
          <span>EQUIPOS_RED</span>
        </li>
        <li
          className={`sidebar-item ${activeTab === 'tickets' ? 'active' : ''}`}
          onClick={() => setActiveTab('tickets')}
        >
          <AlertCircle size={16} />
          <span>TICKETS_SOPORTE</span>
        </li>
        <li
          className={`sidebar-item ${activeTab === 'ordenes' ? 'active' : ''}`}
          onClick={() => setActiveTab('ordenes')}
        >
          <Wrench size={16} />
          <span>ORDENES_TRABAJO</span>
        </li>
        <li
          className={`sidebar-item ${activeTab === 'clientes' ? 'active' : ''}`}
          onClick={() => setActiveTab('clientes')}
        >
          <Users size={16} />
          <span>CLIENTES</span>
        </li>
      </ul>
      <div style={{ padding: '20px', fontSize: '11px', color: 'var(--text-muted)', borderTop: '1px solid var(--border-color)' }}>
        CORE_SYS: ACTIVE<br />
        PORT: 8080<br />
        DB: POSTGRESQL
      </div>
    </aside>
  );
};
