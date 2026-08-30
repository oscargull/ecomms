// Componente de tarjeta para mostrar información de negocios en el panel de admin
export default function BusinessCard({ business, onSendMessage, onSetCommission }) {
  const commissionLabel =
    business.commissionPercent != null
      ? `${business.commissionPercent.toFixed(1)}%`
      : 'Base';

  return (
    <div className="business-card">
      <div className="business-header">
        <div className="business-avatar">
          <i className="bi bi-shop"></i>
        </div>
        <div className="business-rating">
          <i className="bi bi-star-fill text-warning"></i>
          <span>{business.rating ?? '–'}</span>
        </div>
      </div>
      <div className="business-body">
        <h5 className="business-name">{business.name}</h5>
        <p className="business-location mb-1">
          <i className="bi bi-geo-alt me-1"></i>
          {business.city || 'Sin ciudad'}
        </p>
        <p className="mb-1">
          <small className="text-muted">
            <i className="bi bi-box-seam me-1"></i>
            Productos activos: <strong>{business.activeProducts}</strong>
          </small>
        </p>
        <p className="mb-0">
          <small className="text-muted">
            <i className="bi bi-truck me-1"></i>
            Entregas: <strong>{business.totalOrders}</strong>
          </small>
        </p>
      </div>
      <div className="business-footer d-flex justify-content-between align-items-center">
        <div>
          <small className="text-muted d-block">
            Comisión:{' '}
            <strong>
              {commissionLabel}
              {business.commissionPercent == null && business.baseCommissionPercent != null
                ? ` (${business.baseCommissionPercent.toFixed(1)}% base)`
                : ''}
            </strong>
          </small>
          <small className="text-muted d-block">
            Estado:{' '}
            <span className={business.active ? 'text-success' : 'text-danger'}>
              {business.active ? 'Activo' : 'Inactivo'}
            </span>
          </small>
        </div>
        <div className="d-flex flex-column gap-1">
          <button
            type="button"
            className="btn btn-sm btn-outline-primary"
            onClick={onSetCommission}
          >
            <i className="bi bi-percent me-1"></i>
            Comisión
          </button>
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary"
            onClick={onSendMessage}
          >
            <i className="bi bi-envelope me-1"></i>
            Mensaje
          </button>
        </div>
      </div>
    </div>
  );
}

