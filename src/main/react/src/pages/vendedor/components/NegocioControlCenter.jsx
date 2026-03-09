// Left Panel: Negocio Details/Control Center for Vendedor
import { useState, useEffect } from 'react';

export default function NegocioControlCenter({ selectedBusiness }) {
  const [isOpen, setIsOpen] = useState(true);
  const [stats, setStats] = useState({
    pedidosHoy: 0,
    pedidosPendientes: 0,
    ingresosHoy: 0,
    productosActivos: 0
  });

  // TODO: Fetch real stats from API
  useEffect(() => {
    if (selectedBusiness) {
      // Fetch stats
      // setStats({ ... });
    }
  }, [selectedBusiness]);

  if (!selectedBusiness) {
    return (
      <div className="h-100 d-flex align-items-center justify-content-center p-4">
        <div className="text-center">
          <i className="bi bi-building fs-1 text-muted mb-3"></i>
          <p className="text-muted">Selecciona un negocio para comenzar</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-100 d-flex flex-column bg-white border-end" style={{ width: '45%', minWidth: '400px' }}>
      {/* Header Section */}
      <div className="p-4 border-bottom bg-light">
        <div className="d-flex align-items-center justify-content-between mb-3">
          <div className="d-flex align-items-center">
            {selectedBusiness.imagen_url ? (
              <img 
                src={selectedBusiness.imagen_url} 
                alt={selectedBusiness.nombre}
                className="rounded me-3"
                style={{ width: '60px', height: '60px', objectFit: 'cover' }}
              />
            ) : (
              <div 
                className="rounded me-3 d-flex align-items-center justify-content-center bg-primary text-white"
                style={{ width: '60px', height: '60px' }}
              >
                <i className="bi bi-building fs-4"></i>
              </div>
            )}
            <div>
              <h4 className="mb-0 fw-bold">{selectedBusiness.nombre || 'Mi Negocio'}</h4>
              <small className="text-muted">
                {selectedBusiness.direccion || 'Sin dirección'}
              </small>
            </div>
          </div>
        </div>

        {/* Status Toggle */}
        <div className="d-flex align-items-center justify-content-between mb-3">
          <span className="fw-semibold">Estado:</span>
          <div className="form-check form-switch">
            <input
              className="form-check-input"
              type="checkbox"
              role="switch"
              id="statusToggle"
              defaultChecked={isOpen}
              onChange={(e) => setIsOpen(e.target.checked)}
              style={{ width: '3rem', height: '1.5rem', cursor: 'pointer' }}
            />
            <label 
              className="form-check-label fw-bold ms-2" 
              htmlFor="statusToggle"
              style={{ 
                color: isOpen ? '#28a745' : '#dc3545',
                fontSize: '1.1rem'
              }}
            >
              {isOpen ? 'Abierto' : 'Cerrado'}
            </label>
          </div>
        </div>

        {/* Rating */}
        {selectedBusiness.rating && (
          <div className="d-flex align-items-center">
            <div className="d-flex align-items-center me-3">
              <i className="bi bi-star-fill text-warning me-1"></i>
              <span className="fw-semibold">{selectedBusiness.rating.toFixed(1)}</span>
            </div>
            {selectedBusiness.total_ratings && (
              <small className="text-muted">
                ({selectedBusiness.total_ratings} {selectedBusiness.total_ratings === 1 ? 'reseña' : 'reseñas'})
              </small>
            )}
          </div>
        )}
      </div>

      {/* Quick Stats Cards */}
      <div className="p-4 flex-grow-1 overflow-y-auto">
        <h6 className="fw-bold mb-3 text-uppercase text-muted" style={{ fontSize: '0.85rem' }}>
          Estadísticas Rápidas
        </h6>
        
        <div className="d-flex flex-column gap-3">
          {/* Pedidos Hoy */}
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <small className="text-muted d-block mb-1">Pedidos Hoy</small>
                  <h3 className="mb-0 fw-bold">{stats.pedidosHoy}</h3>
                </div>
                <div className="bg-primary bg-opacity-10 rounded p-3">
                  <i className="bi bi-cart-check fs-4 text-primary"></i>
                </div>
              </div>
            </div>
          </div>

          {/* Pedidos Pendientes */}
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <small className="text-muted d-block mb-1">Pedidos Pendientes</small>
                  <div className="d-flex align-items-center gap-2">
                    <h3 className="mb-0 fw-bold">{stats.pedidosPendientes}</h3>
                    {stats.pedidosPendientes > 0 && (
                      <span className="badge bg-danger rounded-pill">
                        {stats.pedidosPendientes}
                      </span>
                    )}
                  </div>
                </div>
                <div className="bg-warning bg-opacity-10 rounded p-3">
                  <i className="bi bi-clock-history fs-4 text-warning"></i>
                </div>
              </div>
            </div>
          </div>

          {/* Ingresos Hoy */}
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <small className="text-muted d-block mb-1">Ingresos Hoy</small>
                  <h3 className="mb-0 fw-bold text-success">
                    €{stats.ingresosHoy.toFixed(2)}
                  </h3>
                </div>
                <div className="bg-success bg-opacity-10 rounded p-3">
                  <i className="bi bi-currency-euro fs-4 text-success"></i>
                </div>
              </div>
            </div>
          </div>

          {/* Productos Activos */}
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <small className="text-muted d-block mb-1">Productos Activos</small>
                  <h3 className="mb-0 fw-bold">{stats.productosActivos}</h3>
                </div>
                <div className="bg-info bg-opacity-10 rounded p-3">
                  <i className="bi bi-box-seam fs-4 text-info"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-4">
          <h6 className="fw-bold mb-3 text-uppercase text-muted" style={{ fontSize: '0.85rem' }}>
            Acciones Rápidas
          </h6>
          <div className="d-grid gap-2">
            <button className="btn btn-primary">
              <i className="bi bi-plus-circle me-2"></i>
              Nuevo Producto
            </button>
            <button className="btn btn-outline-primary">
              <i className="bi bi-list-ul me-2"></i>
              Ver Todos los Pedidos
            </button>
            <button className="btn btn-outline-secondary">
              <i className="bi bi-clock me-2"></i>
              Editar Horarios
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

