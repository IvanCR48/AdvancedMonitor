import { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './views/Dashboard';
import { Equipos } from './views/Equipos';
import { Clientes } from './views/Clientes';
import { Tickets } from './views/Tickets';
import { OrdenesTrabajo } from './views/OrdenesTrabajo';

function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  return (
    <div className="app-container">
      {/* Barra de Navegación Lateral */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Área Principal de Contenido */}
      <main className="main-content">
        <header className="topbar">
          <div className="topbar-title">
            {activeTab === 'dashboard' && 'SYS_MONITOR_DASHBOARD'}
            {activeTab === 'equipos' && 'RED_EQUIPOS_DATABASE'}
            {activeTab === 'tickets' && 'SOPORTE_TECNICO_TICKETS'}
            {activeTab === 'ordenes' && 'LOGISTICA_ORDENES_TRABAJO'}
            {activeTab === 'clientes' && 'CLIENTES_DATABASE'}
          </div>
          <div className="topbar-status">
            <span className="status-dot online"></span>
            <span>API_GATEWAY: CONNECTED</span>
          </div>
        </header>

        <div className="content-body">
          {activeTab === 'dashboard' && <Dashboard />}
          {activeTab === 'equipos' && <Equipos />}
          {activeTab === 'tickets' && <Tickets />}
          {activeTab === 'ordenes' && <OrdenesTrabajo />}
          {activeTab === 'clientes' && <Clientes />}
        </div>
      </main>
    </div>
  );
}

export default App;
