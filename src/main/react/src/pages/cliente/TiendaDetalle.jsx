import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Sidebar from '../../components/layout/Sidebar';
import { useAuth } from '../../context/AuthContext';
import { negocioService } from '../../services/api/negocioService';

// Vista de detalle de tienda para CLIENTE, reutilizando el layout visual de MiTienda
// pero sólo en modo lectura (sin botones de edición/configuración).
export default function TiendaDetalle() {
  const { negocioId } = useParams();
  const { isAuthenticated, userRole, logout, loading: authLoading } = useAuth();
  const [sidePanelOpen, setSidePanelOpen] = useState(true);
  const [negocio, setNegocio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // Wait for auth check to complete before redirecting
  useEffect(() => {
    if (authLoading) {
      return; // Don't redirect while auth is still loading
    }
    if (!isAuthenticated || userRole !== 'CLIENTE') {
      navigate('/');
      return;
    }
  }, [isAuthenticated, userRole, authLoading, navigate]);

  useEffect(() => {
    if (!negocioId) return;
    const loadNegocio = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await negocioService.getById(negocioId);
        const data = response?.data || response;
        setNegocio(data);
      } catch (err) {
        console.error('Error cargando tienda:', err);
        setError('No se pudo cargar la información de la tienda.');
      } finally {
        setLoading(false);
      }
    };
    loadNegocio();
  }, [negocioId]);

  if (!isAuthenticated || userRole !== 'CLIENTE') {
    return null;
  }

  const headerNombre = negocio?.nombre || 'Tienda';
  const headerDireccion =
    negocio?.direccion ||
    negocio?.localizacion?.direccionCompleta ||
    negocio?.localizacion?.direccion ||
    negocio?.ciudad ||
    'Sin dirección';

  return (
    <DashboardLayout isAuthenticated={isAuthenticated} userRole={userRole} onLogout={logout}>
      <div className="d-flex h-100">
        <Sidebar isOpen={sidePanelOpen} onClose={() => setSidePanelOpen(false)} />
        <div
          className="flex-grow-1 d-flex flex-column"
          style={{
            width: sidePanelOpen ? 'calc(100% - 280px)' : '100%',
            transition: 'width 0.3s ease',
            overflow: 'hidden',
          }}
        >
          <div
            className="bg-white border-bottom p-3 d-flex align-items-center justify-content-between"
            style={{ flexShrink: 0 }}
          >
            <div className="d-flex align-items-center gap-2">
              <button className="btn btn-outline-secondary me-2" onClick={() => navigate(-1)}>
                <i className="bi bi-arrow-left"></i>
              </button>
              <h2 className="h4 mb-0">Tienda</h2>
            </div>
            <button
              className="btn btn-outline-secondary d-lg-none"
              onClick={() => setSidePanelOpen(!sidePanelOpen)}
            >
              <i className={`bi bi-${sidePanelOpen ? 'chevron-left' : 'list'}`}></i>
            </button>
          </div>

          <div className="flex-grow-1 overflow-auto p-4" style={{ backgroundColor: '#F9FAFB' }}>
            {loading ? (
              <div
                className="d-flex justify-content-center align-items-center"
                style={{ minHeight: '300px' }}
              >
                <div className="text-center">
                  <div className="spinner-border text-primary mb-3" role="status">
                    <span className="visually-hidden">Cargando...</span>
                  </div>
                  <p className="text-muted">Cargando información de la tienda…</p>
                </div>
              </div>
            ) : error ? (
              <div className="alert alert-warning" role="alert">
                {error}
              </div>
            ) : !negocio ? (
              <div className="alert alert-warning" role="alert">
                No se encontró la tienda solicitada.
              </div>
            ) : (
              <div className="d-flex flex-column gap-4">
                {/* Header similar a MiTienda, sólo lectura */}
                <div className="card border-0 shadow-sm">
                  <div className="card-body">
                    <div className="d-flex align-items-center justify-content-between">
                      <div className="d-flex align-items-center">
                        {negocio.imagen_url || negocio.imagenUrl ? (
                          <img
                            src={negocio.imagen_url || negocio.imagenUrl}
                            alt={headerNombre}
                            className="rounded me-3"
                            style={{ width: '60px', height: '60px', objectFit: 'cover' }}
                          />
                        ) : (
                          <div
                            className="rounded me-3 d-flex align-items-center justify-content-center bg-primary text-white"
                            style={{ width: '60px', height: '60px' }}
                          >
                            <i className="bi bi-shop fs-4"></i>
                          </div>
                        )}
                        <div>
                          <h4 className="mb-0 fw-bold">{headerNombre}</h4>
                          <small className="text-muted">{headerDireccion}</small>
                          {negocio.horario && (
                            <div className="mt-1 text-muted small">
                              <i className="bi bi-clock me-1"></i>
                              {negocio.horario}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="d-flex flex-column align-items-end">
                        {negocio.rating != null && (
                          <div className="d-flex align-items-center mb-1">
                            <i className="bi bi-star-fill text-warning me-1"></i>
                            <span className="fw-semibold me-1">
                              {Number(negocio.rating).toFixed(1)}
                            </span>
                            {negocio.total_ratings ?? negocio.totalRatings ? (
                              <small className="text-muted">
                                ({negocio.total_ratings ?? negocio.totalRatings})
                              </small>
                            ) : null}
                          </div>
                        )}
                        {negocio.precio_nivel && (
                          <small className="text-muted">
                            Nivel de precio: {negocio.precio_nivel}
                          </small>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Placeholder para secciones futuras: catálogo por tienda, horario detallado, etc. */}
                <div className="card border-0 shadow-sm">
                  <div className="card-body">
                    <h5 className="mb-3">Catálogo de esta tienda</h5>
                    <p className="text-muted mb-0">
                      Próximamente podrás ver aquí los productos destacados y el catálogo filtrado
                      por esta tienda.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}


