// Componente de tarjeta para mostrar información de servicios de IA
// Comentario en español: admite acciones opcionales (reinicio, configurar)
// y un panel de configuración inline renderizado como children.
export default function AIServiceCard({ service, onRestart, onConfigure, isExpanded, children }) {
    const statusColor = service.status === 'online' ? 'success' : 'danger';

    return (
        <div className="ai-service-card">
            <div className="service-header d-flex justify-content-between align-items-center">
                <div className={`service-status status-${statusColor}`}>
                    <span className="status-dot"></span>
                    {service.status.toUpperCase()}
                </div>
                {service.label && (
                    <span className="badge bg-light text-dark border ms-2">{service.label}</span>
                )}
            </div>
            <div className="service-body">
                <h5 className="service-name">
                    <i className="bi bi-cpu me-2"></i>
                    {service.name}
                </h5>
                {service.description && (
                    <p className="text-muted small mb-1">{service.description}</p>
                )}
                <p className="service-url text-muted mb-2">{service.url}</p>
                <div className="service-metrics">
                    <div className="metric">
                        <label>Uptime</label>
                        <span className="metric-value">{service.uptime}</span>
                    </div>
                    {service.lastCheck && (
                        <div className="metric">
                            <label>Último check</label>
                            <span className="metric-value">{service.lastCheck}</span>
                        </div>
                    )}
                </div>
            </div>
            <div className="service-footer d-flex justify-content-between align-items-center flex-wrap gap-2">
                <div className="d-flex gap-2">
                    <button
                        type="button"
                        className="btn btn-sm btn-outline"
                        onClick={onRestart}
                        disabled={!onRestart}
                    >
                        <i className="bi bi-arrow-clockwise me-1"></i>
                        Reiniciar
                    </button>
                    <button
                        type="button"
                        className="btn btn-sm btn-outline"
                        onClick={onConfigure}
                        disabled={!onConfigure}
                    >
                        <i className="bi bi-gear me-1"></i>
                        {isExpanded ? 'Ocultar' : 'Configurar'}
                    </button>
                </div>
            </div>

            {isExpanded && children && (
                <div className="service-config mt-3">
                    {children}
                </div>
            )}
        </div>
    );
}

