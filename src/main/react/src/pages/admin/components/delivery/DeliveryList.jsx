// Componente de lista de entregas activas
export default function DeliveryList({ deliveries, selectedId, onSelect }) {
    const getStatusColor = (estado) => {
        switch (estado) {
            case 'EN_CAMINO': return 'info';
            case 'ENTREGADO': return 'success';
            case 'RETRASADA': return 'danger';
            default: return 'secondary';
        }
    };

    const getStatusIcon = (estado) => {
        switch (estado) {
            case 'EN_CAMINO': return 'truck';
            case 'ENTREGADO': return 'check-circle';
            case 'RETRASADA': return 'exclamation-triangle';
            default: return 'circle';
        }
    };

    return (
        <div className="delivery-list">
            <h6 className="list-title">Entregas en Tiempo Real</h6>
            <div className="list-items">
                {deliveries.length === 0 ? (
                    <div className="empty-state-sm">
                        <i className="bi bi-inbox"></i>
                        <p>No hay entregas activas</p>
                    </div>
                ) : (
                    deliveries.map(delivery => (
                        <div
                            key={delivery.id}
                            className={`delivery-item ${selectedId === delivery.id ? 'selected' : ''}`}
                            onClick={() => onSelect(delivery)}
                        >
                            <div className="delivery-item-header">
                                <span className="delivery-id">#{delivery.compraId}</span>
                                <span className={`badge badge-${getStatusColor(delivery.estado)}`}>
                                    <i className={`bi bi-${getStatusIcon(delivery.estado)} me-1`}></i>
                                    {delivery.estado}
                                </span>
                            </div>

                            <p className="delivery-customer">
                                <i className="bi bi-person me-1"></i>
                                {delivery.customer}
                            </p>

                            <div className="delivery-progress-bar">
                                <div
                                    className="progress-fill"
                                    style={{ width: `${delivery.progress}%` }}
                                ></div>
                            </div>

                            <div className="delivery-meta">
                                <span>
                                    <i className="bi bi-clock me-1"></i>
                                    ETA: {delivery.estimatedTime}m
                                </span>
                                <span>
                                    <i className="bi bi-signpost me-1"></i>
                                    {delivery.distanceRemaining}km
                                </span>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

