// Vista principal de gestión de entregas con pestañas
import { useState } from 'react';
import LiveDeliveryMap from './delivery/LiveDeliveryMap';
import DeliveryHistory from './delivery/DeliveryHistory';
import RoutePerformance from './delivery/RoutePerformance';

export default function AdminEntregas() {
    const [activeTab, setActiveTab] = useState('live'); // live, history, performance

    return (
        <div className="admin-view">
            <div className="view-header">
                <h1>
                    <i className="bi bi-truck me-2"></i>
                    Gestión de Entregas
                </h1>
                <p className="text-muted">Seguimiento en tiempo real y análisis de rutas</p>
            </div>

            <ul className="nav nav-tabs nav-tabs-custom mb-4">
                <li className="nav-item">
                    <button
                        className={`nav-link ${activeTab === 'live' ? 'active' : ''}`}
                        onClick={() => setActiveTab('live')}
                    >
                        <i className="bi bi-broadcast me-2"></i>
                        Mapa en Vivo
                    </button>
                </li>
                <li className="nav-item">
                    <button
                        className={`nav-link ${activeTab === 'history' ? 'active' : ''}`}
                        onClick={() => setActiveTab('history')}
                    >
                        <i className="bi bi-clock-history me-2"></i>
                        Historial
                    </button>
                </li>
                <li className="nav-item">
                    <button
                        className={`nav-link ${activeTab === 'performance' ? 'active' : ''}`}
                        onClick={() => setActiveTab('performance')}
                    >
                        <i className="bi bi-graph-up me-2"></i>
                        Rendimiento
                    </button>
                </li>
            </ul>

            <div className="tab-content">
                {activeTab === 'live' && <LiveDeliveryMap />}
                {activeTab === 'history' && <DeliveryHistory />}
                {activeTab === 'performance' && <RoutePerformance />}
            </div>
        </div>
    );
}

