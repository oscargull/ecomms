import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Sidebar from '../../components/layout/Sidebar';
import { useAuth } from '../../context/AuthContext';
import { clienteService } from '../../services/api/clienteService';
import { MapContainer, TileLayer, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const formatCurrency = (value) =>
  new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(value ?? 0);

const hasWindow = typeof window !== 'undefined';

function Pedidos() {
  const { isAuthenticated, userRole, logout, loading: authLoading } = useAuth();
  const [sidePanelOpen, setSidePanelOpen] = useState(true);
  const [compras, setCompras] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [resumenes, setResumenes] = useState({});
  const [loadingResumenes, setLoadingResumenes] = useState(false);

  // Wait for auth check to complete
  if (authLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
      </div>
    );
  }

  useEffect(() => {
    if (!isAuthenticated || userRole !== 'CLIENTE') return;

    const loadCompras = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await clienteService.getMisCompras();
        const data = Array.isArray(response?.data) ? response.data : Array.isArray(response) ? response : [];
        setCompras(data);
      } catch (err) {
        console.error('Error cargando compras del cliente:', err);
        setError('No se pudieron cargar tus pedidos.');
      } finally {
        setLoading(false);
      }
    };

    loadCompras();
  }, [isAuthenticated, userRole]);

  useEffect(() => {
    if (!isAuthenticated || userRole !== 'CLIENTE') return;
    if (!compras || compras.length === 0) return;

    let cancelled = false;

    const loadResumenes = async () => {
      try {
        setLoadingResumenes(true);
        const results = await Promise.all(
          compras.map(async (compra) => {
            try {
              const response = await clienteService.getResumenEntrega(compra.compraId);
              return { compraId: compra.compraId, data: response };
            } catch (err) {
              // Silenciar errores individuales para no romper toda la vista
              console.debug('No se pudo cargar el resumen de entrega para compra', compra.compraId, err);
              return null;
            }
          })
        );
        if (cancelled) return;
        const next = {};
        results
          .filter(Boolean)
          .forEach(({ compraId, data }) => {
            // Algunos clientes axios devuelven en data, otros ya desenvuelven
            next[compraId] = data?.data ?? data;
          });
        setResumenes(next);
      } finally {
        if (!cancelled) {
          setLoadingResumenes(false);
        }
      }
    };

    loadResumenes();

    return () => {
      cancelled = true;
    };
  }, [compras, isAuthenticated, userRole]);

  if (!isAuthenticated || userRole !== 'CLIENTE') {
    return null; // Will be handled by navigation
  }

  const renderEstadoBadge = (estado) => {
    const value = (estado || '').toString();
    const map = {
      PENDIENTE: 'warning',
      CONFIRMADA: 'info',
      EN_PREPARACION: 'primary',
      ENVIADA: 'primary',
      ENTREGADA: 'success',
      CANCELADA: 'danger',
    };
    const variant = map[value] || 'secondary';
    return <span className={`badge bg-${variant}`}>{value || 'PENDIENTE'}</span>;
  };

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
            <h2 className="h4 mb-0">
              <i className="bi bi-receipt me-2"></i>
              Mis Pedidos
            </h2>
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
                  <p className="text-muted">Cargando tus pedidos…</p>
                </div>
              </div>
            ) : error ? (
              <div className="alert alert-warning" role="alert">
                {error}
              </div>
            ) : compras.length === 0 ? (
              <div className="text-center py-5">
                <i className="bi bi-receipt fs-1 text-muted d-block mb-3"></i>
                <p className="text-muted mb-1">Todavía no has realizado ningún pedido.</p>
                <p className="text-muted">Explora el catálogo y añade productos al carrito para empezar.</p>
              </div>
            ) : (
              <div className="container-fluid">
                <div className="row g-3">
                  {compras.map((compra) => (
                    <div key={compra.compraId} className="col-12 col-md-6 col-lg-4">
                      <div className="card shadow-sm border-0 h-100">
                        <div className="card-body d-flex flex-column">
                          {/* Cabecera de pedido */}
                          <div className="d-flex justify-content-between align-items-start mb-2">
                            <div>
                              <h5 className="card-title mb-1">Pedido #{compra.compraId}</h5>
                              <small className="text-muted">
                                {compra.fechaCompra
                                  ? new Date(compra.fechaCompra).toLocaleString('es-ES')
                                  : 'Fecha no disponible'}
                              </small>
                            </div>
                            {renderEstadoBadge(compra.estado)}
                          </div>
                          {compra.direccionEntrega && (
                            <p className="text-muted small mb-2">
                              <i className="bi bi-geo-alt me-1"></i>
                              {compra.direccionEntrega}
                            </p>
                          )}
                          {compra.descripcion && (
                            <p className="text-muted small mb-2">{compra.descripcion}</p>
                          )}

                          {/* Resumen de tiendas / aprobación */}
                          {(() => {
                            const resumen = resumenes[compra.compraId];
                            if (loadingResumenes && !resumen) {
                              return (
                                <div className="text-muted small mb-2">
                                  <i className="bi bi-arrow-repeat me-1"></i>
                                  Calculando resumen de entrega…
                                </div>
                              );
                            }
                            if (!resumen) {
                              return null;
                            }
                            const {
                              totalTiendas,
                              tiendasCompletamenteAprobadas,
                              totalItems,
                              itemsAprobados,
                              distanciaTotalKm,
                              routeGeometry,
                            } = resumen;

                            const hasRoute =
                              Array.isArray(routeGeometry) && routeGeometry.length > 1 && hasWindow;

                            const polylinePositions = hasRoute
                              ? routeGeometry.map((pair) => [pair[0], pair[1]])
                              : [];

                            return (
                              <div className="mb-2">
                                <div className="d-flex justify-content-between align-items-center mb-1">
                                  <small className="text-muted">
                                    Tiendas aprobadas:{' '}
                                    <span className="fw-semibold">
                                      {tiendasCompletamenteAprobadas}/{totalTiendas || 0}
                                    </span>
                                  </small>
                                  <small className="text-muted">
                                    Items aprobados:{' '}
                                    <span className="fw-semibold">
                                      {itemsAprobados}/{totalItems || 0}
                                    </span>
                                  </small>
                                </div>
                                {distanciaTotalKm && (
                                  <small className="text-muted d-block mb-1">
                                    Distancia estimada de ruta:{' '}
                                    <span className="fw-semibold">
                                      {distanciaTotalKm.toFixed(1)} km
                                    </span>
                                  </small>
                                )}
                                <div
                                  className="border rounded overflow-hidden"
                                  style={{ height: '160px', backgroundColor: '#E5E7EB' }}
                                >
                                  {hasRoute ? (
                                    <MapContainer
                                      center={polylinePositions[0]}
                                      zoom={13}
                                      scrollWheelZoom={false}
                                      style={{ height: '100%', width: '100%' }}
                                      attributionControl={false}
                                      zoomControl={false}
                                    >
                                      <TileLayer
                                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                        attribution="&copy; OpenStreetMap contributors"
                                      />
                                      <Polyline
                                        positions={polylinePositions}
                                        pathOptions={{ color: '#2563eb', weight: 4 }}
                                      />
                                    </MapContainer>
                                  ) : (
                                    <div className="d-flex align-items-center justify-content-center h-100 text-muted small">
                                      <i className="bi bi-map me-2"></i>
                                      Ruta aún no disponible para este pedido.
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })()}

                          {/* Totales económicos */}
                          <div className="mt-auto pt-2 border-top">
                            <div className="d-flex justify-content-between align-items-center mt-2">
                              <div>
                                <small className="text-muted d-block">Total productos</small>
                                <span className="fw-semibold">
                                  {formatCurrency(compra.precioTotal - (compra.deliveryCost || 0))}
                                </span>
                              </div>
                              <div>
                                <small className="text-muted d-block">Envío</small>
                                <span className="fw-semibold">
                                  {compra.deliveryCost && compra.deliveryCost > 0
                                    ? formatCurrency(compra.deliveryCost)
                                    : 'Gratis'}
                                </span>
                              </div>
                              <div>
                                <small className="text-muted d-block">Total</small>
                                <span className="fw-bold text-primary">
                                  {formatCurrency(compra.precioTotal)}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default Pedidos;

