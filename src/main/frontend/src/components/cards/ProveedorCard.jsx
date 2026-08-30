const formatCurrency = (value) => {
  if (value === null || value === undefined) return '—';
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2
  }).format(Number(value));
};

const formatNumber = (value) => {
  if (value === null || value === undefined) return '—';
  return new Intl.NumberFormat('es-ES').format(Number(value));
};

const formatDate = (value) => {
  if (!value) return '—';
  const date = typeof value === 'string' ? new Date(value) : value;
  return date.toLocaleDateString('es-ES', { day: '2-digit', month: 'short' });
};

export default function ProveedorCard({
  proveedor,
  stats = {},
  onNewOrder,
  onViewHistory,
  onEdit
}) {
  const {
    name: nombre,
    type: tipo,
    email,
    phone: telefono,
    average_rating: valoracionPromedio,
    total_ratings: totalValoraciones,
    order_min_quantity: pedidoCantidadMinima,
    order_min_price: pedidoPrecioMinimo,
    shipping_cost_minimum: costoEnvioMinimo,
    shipping_cost_base: costoEnvioBase,
    distance_to_zamora: distanciaAZamora,
    city: ciudad,
    country: pais,
    website: sitioWeb,
    contact_name: contactoNombre
  } = proveedor || {};

  const {
    productosSuministrados,
    totalPedidos,
    importeTotalPedidos,
    ultimoPedido,
    tiempoEntregaPromedio,
    categorias = []
  } = stats;

  return (
    <div
      className="card border-0 shadow-sm mb-3"
      style={{ borderRadius: '16px', overflow: 'hidden' }}
    >
      <div className="card-body p-4">
        <div className="d-flex justify-content-between align-items-start mb-3">
          <div>
            <p className="text-uppercase text-muted small mb-1">
              {tipo ? `Proveedor · ${tipo}` : 'Proveedor'}
            </p>
            <h4 className="fw-bold mb-1">
              <span role="img" aria-label="building" className="me-2">
                🏢
              </span>
              {nombre || 'Sin nombre'}
            </h4>
            {(ciudad || pais) && (
              <p className="text-muted mb-0">
                {ciudad} {pais && `· ${pais}`}
                {distanciaAZamora && (
                  <>
                    {' '}
                    · <i className="bi bi-geo-alt me-1" />
                    {`${distanciaAZamora} km de Zamora`}
                  </>
                )}
              </p>
            )}
          </div>
          <span className="badge rounded-pill bg-primary-subtle text-primary fw-semibold">
            ⭐ Principal
          </span>
        </div>

        <div className="d-flex flex-wrap gap-3 text-muted small mb-4">
          {email && (
            <span>
              <i className="bi bi-envelope me-2" />
              {email}
            </span>
          )}
          {telefono && (
            <span>
              <i className="bi bi-telephone me-2" />
              {telefono}
            </span>
          )}
          {contactoNombre && (
            <span>
              <i className="bi bi-person-circle me-2" />
              {contactoNombre}
            </span>
          )}
          {sitioWeb && (
            <span>
              <i className="bi bi-globe me-2" />
              {sitioWeb.replace(/^https?:\/\//, '')}
            </span>
          )}
        </div>

        <div className="row g-3 mb-4">
          <div className="col-sm-6 col-lg-4">
            <div className="bg-light rounded-4 p-3 h-100">
              <p className="text-muted text-uppercase small mb-1">
                📦 Productos suministrados
              </p>
              <h5 className="mb-0 fw-bold">
                {formatNumber(productosSuministrados) || '—'}
              </h5>
            </div>
          </div>
          <div className="col-sm-6 col-lg-4">
            <div className="bg-light rounded-4 p-3 h-100">
              <p className="text-muted text-uppercase small mb-1">
                🛒 Total pedidos
              </p>
              <h5 className="mb-0 fw-bold">
                {formatNumber(totalPedidos)} · {formatCurrency(importeTotalPedidos)}
              </h5>
              <small className="text-muted">
                Último: {formatDate(ultimoPedido)}
              </small>
            </div>
          </div>
          <div className="col-sm-6 col-lg-4">
            <div className="bg-light rounded-4 p-3 h-100">
              <p className="text-muted text-uppercase small mb-1">
                ⏱️ Tiempo entrega
              </p>
              <h5 className="mb-0 fw-bold">{tiempoEntregaPromedio || '2-3 días'}</h5>
              {valoracionPromedio && (
                <small className="text-muted">
                  ⭐ {Number(valoracionPromedio).toFixed(1)}/5 ·{' '}
                  {formatNumber(totalValoraciones)} valoraciones
                </small>
              )}
            </div>
          </div>
        </div>

        <div className="row g-3 mb-4">
          <div className="col-md-4">
            <div className="border rounded-4 p-3 h-100">
              <p className="text-muted small mb-1">Pedido mínimo</p>
              <p className="fw-semibold mb-0">
                {formatCurrency(pedidoPrecioMinimo)} · {formatNumber(pedidoCantidadMinima)} uds
              </p>
            </div>
          </div>
          <div className="col-md-4">
            <div className="border rounded-4 p-3 h-100">
              <p className="text-muted small mb-1">Envío</p>
              <p className="fw-semibold mb-0">
                Gratis desde {formatCurrency(costoEnvioMinimo)}
              </p>
              <small className="text-muted">
                Base: {formatCurrency(costoEnvioBase)}
              </small>
            </div>
          </div>
          <div className="col-md-4">
            <div className="border rounded-4 p-3 h-100">
              <p className="text-muted small mb-1">Categorías</p>
              {categorias.length ? (
                <div className="d-flex flex-wrap gap-2">
                  {categorias.slice(0, 3).map((cat) => (
                    <span key={cat} className="badge bg-secondary-subtle text-secondary">
                      {cat}
                    </span>
                  ))}
                  {categorias.length > 3 && (
                    <span className="badge bg-secondary-subtle text-secondary">
                      +{categorias.length - 3}
                    </span>
                  )}
                </div>
              ) : (
                <p className="mb-0 text-muted">Sin clasificar</p>
              )}
            </div>
          </div>
        </div>

        <div className="d-flex flex-wrap gap-2">
          
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNewOrder?.(proveedor)}
          >
            Nuevo pedido
          </button>
          <button
            type="button"
            className="btn btn-outline-primary"
            onClick={() => onViewHistory?.(proveedor)}
          >
            Ver historial
          </button>
          <button
            type="button"
            className="btn btn-outline-dark"
            onClick={() => onEdit?.(proveedor)}
          >
            Editar
          </button>
        </div>
      </div>
    </div>
  );
}


