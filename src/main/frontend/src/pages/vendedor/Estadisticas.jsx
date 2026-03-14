import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Sidebar from '../../components/layout/Sidebar';
import { useAuth } from '../../context/AuthContext';
import { useBusiness } from '../../context/BusinessContext';
import { useNavigate } from 'react-router-dom';
import { negocioService } from '../../services/api/negocioService';

const formatCurrency = (value) =>
  new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(value ?? 0);

export default function Estadisticas() {
  const { isAuthenticated, userRole, logout, loading: authLoading } = useAuth();
  const { myBusiness } = useBusiness();
  const navigate = useNavigate();
  const [sidePanelOpen, setSidePanelOpen] = useState(true);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Wait for auth check to complete before redirecting
  useEffect(() => {
    if (authLoading) {
      return; // Don't redirect while auth is still loading
    }
    if (!isAuthenticated || userRole !== 'VENDEDOR') {
      navigate('/');
    }
  }, [isAuthenticated, userRole, authLoading, navigate]);

  useEffect(() => {
    const loadStats = async () => {
      if (!myBusiness) return;
      setLoading(true);
      setError(null);
      try {
        const response = await negocioService.getEstadisticas(
          myBusiness.negocio_id ?? myBusiness.negocioId
        );
        setStats(response?.data || response);
      } catch (err) {
        console.error('Error cargando estadísticas del negocio:', err);
        setError('No se pudieron cargar las estadísticas.');
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, [myBusiness]);

  if (!isAuthenticated || userRole !== 'VENDEDOR') {
    return null;
  }

  const pedidosPorEstado = stats?.pedidosPorEstado || {};
  const topProductos = stats?.topProductos || [];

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
            <div>
              <h2 className="h4 mb-0">Estadísticas</h2>
              {myBusiness && (
                <small className="text-muted">
                  Análisis de <strong>{myBusiness.nombre}</strong>
                </small>
              )}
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
              <div className="text-center py-5">
                <div className="spinner-border text-primary mb-3" role="status">
                  <span className="visually-hidden">Cargando...</span>
                </div>
                <p className="text-muted">Cargando estadísticas…</p>
              </div>
            ) : error ? (
              <div className="alert alert-warning" role="alert">
                {error}
              </div>
            ) : (
              <>
                <div className="row g-3 mb-4">
                  <div className="col-md-6 col-lg-3">
                    <div className="card border-0 shadow-sm">
                      <div className="card-body">
                        <h6 className="text-muted text-uppercase small mb-2">Ventas totales</h6>
                        <h3 className="mb-0 fw-bold">{formatCurrency(stats?.ventasTotales)}</h3>
                        <small className="text-muted">Histórico</small>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-6 col-lg-3">
                    <div className="card border-0 shadow-sm">
                      <div className="card-body">
                        <h6 className="text-muted text-uppercase small mb-2">Pedidos totales</h6>
                        <h3 className="mb-0 fw-bold">{stats?.pedidosTotales ?? 0}</h3>
                        <small className="text-muted">Compras asociadas</small>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-6 col-lg-3">
                    <div className="card border-0 shadow-sm">
                      <div className="card-body">
                        <h6 className="text-muted text-uppercase small mb-2">Ventas últimos 30 días</h6>
                        <h3 className="mb-0 fw-bold">
                          {formatCurrency(stats?.ventasUltimos30Dias)}
                        </h3>
                        <small className="text-muted">Tendencia reciente</small>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-6 col-lg-3">
                    <div className="card border-0 shadow-sm">
                      <div className="card-body">
                        <h6 className="text-muted text-uppercase small mb-2">Pedidos entregados</h6>
                        <h3 className="mb-0 fw-bold">{pedidosPorEstado.ENTREGADA ?? 0}</h3>
                        <small className="text-muted">Estados completados</small>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="row g-3">
                  <div className="col-lg-8">
                    <div className="card border-0 shadow-sm h-100">
                      <div className="card-header bg-white border-bottom">
                        <h5 className="mb-0">Pedidos por estado</h5>
                      </div>
                      <div className="card-body">
                        {Object.keys(pedidosPorEstado).length === 0 ? (
                          <div className="text-center text-muted py-4">
                            <i className="bi bi-clipboard-data fs-1 d-block mb-2"></i>
                            Sin datos todavía
                          </div>
                        ) : (
                          <div className="d-flex flex-wrap gap-3">
                            {Object.entries(pedidosPorEstado).map(([estado, total]) => (
                              <div key={estado} className="d-flex align-items-center gap-2">
                                <span className="badge bg-light text-dark">{estado}</span>
                                <strong>{total}</strong>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="col-lg-4">
                    <div className="card border-0 shadow-sm h-100">
                      <div className="card-header bg-white border-bottom">
                        <h5 className="mb-0">Top productos</h5>
                      </div>
                      <div className="card-body">
                        {topProductos.length === 0 ? (
                          <div className="text-center text-muted py-4">
                            <i className="bi bi-box-seam fs-1 d-block mb-2"></i>
                            No hay ventas todavía
                          </div>
                        ) : (
                          <ul className="list-group list-group-flush">
                            {topProductos.map((producto) => (
                              <li
                                key={producto.productoId}
                                className="list-group-item d-flex justify-content-between px-0"
                              >
                                <div>
                                  <div className="fw-semibold">{producto.titulo || 'Producto'}</div>
                                  <small className="text-muted">
                                    {producto.cantidadVendida} ud.
                                  </small>
                                </div>
                                <span className="fw-semibold text-primary">
                                  {formatCurrency(producto.ingresoTotal)}
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

