const Details = ({ poi }) => {
  const tags = poi.tags || {};
  const getCategoryIcon = () => {
    if (tags.shop) return '🛍️';
    if (tags.amenity === 'restaurant' || tags.amenity === 'cafe') return '🍽️';
    if (tags.amenity === 'bank' || tags.amenity === 'atm') return '🏦';
    if (tags.amenity === 'pharmacy') return '💊';
    if (tags.amenity === 'hospital' || tags.amenity === 'clinic') return '🏥';
    if (tags.tourism === 'hotel') return '🏨';
    return '📍';
  };
  const getCategoryName = () => {
    if (tags.shop) return `Tienda: ${tags.shop}`;
    if (tags.amenity) return `Servicio: ${tags.amenity}`;
    if (tags.tourism) return `Turismo: ${tags.tourism}`;
    if (tags.office) return `Oficina: ${tags.office}`;
    return 'Punto de interés';
  };
  return (
    <div className="card" style={{ minWidth: '250px', maxWidth: '300px' }}>
      <div className="card-body">
        <div className="d-flex align-items-center mb-2">
          <span className="me-2 fs-5">
            {getCategoryIcon()}
          </span>
          <h5 className="card-title mb-0">
            {tags.name || 'Negocio sin nombre'}
          </h5>
        </div>
        <p className="text-muted small mb-3">
          {getCategoryName()}
        </p>
        
        <div className="border-top pt-3">
          {tags['addr:street'] && (
            <div className="mb-2">
              <strong>📍 Dirección:</strong><br />
              <small>
                {tags['addr:street']} {tags['addr:housenumber']}
                {tags['addr:postcode'] && `, ${tags['addr:postcode']}`}
                {tags['addr:city'] && `, ${tags['addr:city']}`}
              </small>
            </div>
          )}
          {tags.phone && (
            <div className="mb-2">
              <strong>📞 Teléfono:</strong> <small>{tags.phone}</small>
            </div>
          )}
          {tags.website && (
            <div className="mb-2">
              <strong>🌐 Web:</strong><br />
              <a 
                href={tags.website.startsWith('http') ? tags.website : `https://${tags.website}`}
                target="_blank" 
                rel="noopener noreferrer"
                className="text-break small"
              >
                {tags.website}
              </a>
            </div>
          )}
          {tags['opening_hours'] && (
            <div className="mb-2">
              <strong>🕒 Horario:</strong> <small>{tags['opening_hours']}</small>
            </div>
          )}
          {tags.cuisine && (
            <div className="mb-2">
              <strong>🍴 Cocina:</strong> <small>{tags.cuisine}</small>
            </div>
          )}
        </div>
        
        <div className="border-top pt-2 mt-3">
          <small className="text-muted">
            <em>Datos de OpenStreetMap • ID: {poi.id}</em>
          </small>
        </div>
      </div>
    </div>
  );
};

export default Details;


