// Componente para gestionar aprobaciones de negocios
export default function BusinessApproval({ approvals, onApprove, onSetCommission }) {
  return (
    <div className="approval-list">
      {approvals.length === 0 ? (
        <div className="empty-state">
          <i className="bi bi-check-circle-fill"></i>
          <p>No hay negocios pendientes de aprobación</p>
        </div>
      ) : (
        approvals.map((business) => (
          <div key={business.negocioId} className="approval-item">
            <div className="approval-info">
              <h5>{business.nombre}</h5>
              <p className="text-muted">{business.tipo}</p>
              <small className="d-block">Ciudad: {business.ciudad || 'N/D'}</small>
              <small className="d-block">Registrado: {business.fechaRegistro || 'N/D'}</small>
            </div>
            <div className="approval-actions d-flex flex-column gap-2">
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={() => onSetCommission(business)}
              >
                <i className="bi bi-percent me-1"></i>
                Comisión
              </button>
              <button
                type="button"
                className="btn btn-success btn-sm"
                onClick={() => onApprove(business, true)}
              >
                <i className="bi bi-check-lg me-1"></i>
                Aprobar
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => onApprove(business, false)}
              >
                <i className="bi bi-x-lg me-1"></i>
                Rechazar
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

