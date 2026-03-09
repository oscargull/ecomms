// componente de tarjeta de negocio
// Nota: Este componente se usa tanto en vistas de cliente como de vendedor.
// La lógica de negocio más compleja (elección de tienda, etc.) se mantiene fuera.

import PropTypes from 'prop-types';

export default function BusinessCard({ business, onClick }) {
  if (!business) return null;

  const name = business.nombre || business.business_name || 'Tienda sin nombre';
  const imageUrl =
    business.imagen_url ||
    business.imagenUrl ||
    'https://via.placeholder.com/300x200?text=Tienda';
  const address =
    business.direccion ||
    business.localizacion?.direccionCompleta ||
    business.localizacion?.direccion ||
    business.ciudad ||
    'Sin dirección';
  const rating = business.rating;
  const totalRatings = business.total_ratings ?? business.totalRatings ?? null;

  return (
    <div
      className="card h-100 shadow-sm border-0 business-card"
      style={{ cursor: onClick ? 'pointer' : 'default' }}
      onClick={onClick}
    >
      <div className="position-relative">
        <img
          src={imageUrl}
          alt={name}
          className="card-img-top"
          style={{ height: '160px', objectFit: 'cover' }}
        />
        {business.distancia_km != null || business.distanciaKm != null ? (
          <span
            className="badge bg-light text-dark position-absolute top-0 end-0 m-2"
            style={{ backdropFilter: 'blur(4px)' }}
          >
            {Number(business.distancia_km ?? business.distanciaKm).toFixed(1)} km
          </span>
        ) : null}
      </div>
      <div className="card-body d-flex flex-column">
        <h5 className="card-title mb-1 text-truncate">{name}</h5>
        <p className="card-text text-muted small mb-2 text-truncate">{address}</p>
        {rating != null && (
          <div className="d-flex align-items-center mb-2">
            <i className="bi bi-star-fill text-warning me-1"></i>
            <span className="fw-semibold me-1">{Number(rating).toFixed(1)}</span>
            {totalRatings != null && (
              <small className="text-muted">({totalRatings})</small>
            )}
          </div>
        )}
        {business.horario && (
          <p className="text-muted small mb-0">
            <i className="bi bi-clock me-1"></i>
            {business.horario}
          </p>
        )}
      </div>
    </div>
  );
}

BusinessCard.propTypes = {
  business: PropTypes.object,
  onClick: PropTypes.func,
};
