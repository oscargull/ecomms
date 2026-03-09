// Componente de panel de detalles de entrega
export default function DeliveryDetails({ delivery, onClose }) {
    const formatTime = (isoString) => {
        return new Date(isoString).toLocaleTimeString('es-ES', {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className="delivery-details-panel">
            <div className="panel-header">
                <h5>Detalles de Entrega</h5>
                <button className="btn-close-panel" onClick={onClose}>
                    <i className="bi bi-x-lg"></i>
                </button>
            </div>

            <div className="panel-body">
                <div className="detail-section">
                    <h6>Información General</h6>
                    <div className="detail-row">
                        <span>ID Compra:</span>
                        <strong>#{delivery.compraId}</strong>
                    </div>
                    <div className="detail-row">
                        <span>Cliente:</span>
                        <strong>{delivery.customer}</strong>
                    </div>
                    <div className="detail-row">
                        <span>Hora Inicio:</span>
                        <strong>{formatTime(delivery.startTime)}</strong>
                    </div>
                    <div className="detail-row">
                        <span>Estado:</span>
                        <span className={`badge badge-${delivery.estado === 'EN_CAMINO' ? 'info' : 'success'}`}>
                            {delivery.estado}
                        </span>
                    </div>
                </div>

                <div className="detail-section">
                    <h6>Progreso</h6>
                    <div className="progress-detail">
                        <div className="progress-bar-large">
                            <div
                                className="progress-fill"
                                style={{ width: `${delivery.progress}%` }}
                            ></div>
                        </div>
                        <span className="progress-text">{delivery.progress}%</span>
                    </div>
                    <div className="detail-row">
                        <span>Tiempo Estimado:</span>
                        <strong>{delivery.estimatedTime} minutos</strong>
                    </div>
                    <div className="detail-row">
                        <span>Distancia Restante:</span>
                        <strong>{delivery.distanceRemaining} km</strong>
                    </div>
                </div>

                <div className="detail-section">
                    <h6>Paradas ({delivery.stops?.length || 0})</h6>
                    <div className="stops-timeline">
                        {delivery.stops?.map((stop, idx) => (
                            <div key={idx} className={`stop-item ${stop.completed ? 'completed' : ''}`}>
                                <div className="stop-marker">
                                    {stop.completed ? (
                                        <i className="bi bi-check-circle-fill text-success"></i>
                                    ) : (
                                        <i className="bi bi-circle"></i>
                                    )}
                                </div>
                                <div className="stop-content">
                                    <strong>{stop.negocio}</strong>
                                    <small className="text-muted">
                                        {stop.lat.toFixed(4)}, {stop.lng.toFixed(4)}
                                    </small>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="panel-footer">
                <button className="btn btn-sm btn-outline w-100">
                    <i className="bi bi-geo-alt me-2"></i>
                    Centrar en Mapa
                </button>
            </div>
        </div>
    );
}

