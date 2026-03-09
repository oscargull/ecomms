// Componente para mostrar el estado de salud de los servicios del sistema
import { useState, useEffect } from 'react';
import { adminService } from '../../../services/api/adminService';

export default function ServiceHealth() {
    const [services, setServices] = useState([]);

    useEffect(() => {
        checkServices();
        const interval = setInterval(checkServices, 30000);
        return () => clearInterval(interval);
    }, []);

    const checkServices = async () => {
        try {
            // TODO (healthchecks): sustituir la respuesta demo por comprobaciones reales HTTP/ping contra cada servicio.
            const data = await adminService.getDashboardServiceHealth();
            if (Array.isArray(data)) {
                setServices(data);
                return;
            }
        } catch (e) {
            // Comentario en español: si no podemos consultar el backend usamos una lista fija de servicios.
            console.warn('No se pudo consultar estado de servicios real, usando demo', e);
        }

        setServices([
            { name: 'API Backend', status: 'online', latency: 45 },
            { name: 'PostgreSQL', status: 'online', latency: 12 },
            { name: 'Embedding Service', status: 'online', latency: 230 },
            { name: 'Chatbot Service', status: 'online', latency: 180 },
            { name: 'OSRM Routing', status: 'offline', latency: null }
        ]);
    };

    return (
        <div className="service-health-card">
            <div className="card-header">
                <h5><i className="bi bi-heart-pulse me-2"></i>Estado de Servicios</h5>
            </div>
            <div className="service-list">
                {services.map((service, idx) => (
                    <div key={idx} className="service-item">
                        <div className="service-info">
                            <span className={`status-dot ${service.status}`}></span>
                            <span className="service-name">{service.name}</span>
                        </div>
                        {service.latency && (
                            <span className="service-latency">{service.latency}ms</span>
                        )}
                        {!service.latency && service.status === 'offline' && (
                            <span className="text-danger">Offline</span>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}

