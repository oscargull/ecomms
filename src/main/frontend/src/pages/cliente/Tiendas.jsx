import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Sidebar from '../../components/layout/Sidebar';
import BusinessCard from '../../components/cards/BusinessCard';
import { useAuth } from '../../context/AuthContext';
import { negocioService } from '../../services/api/negocioService';

// Vista de cliente: listado de tiendas/negocios disponibles.
export default function Tiendas() {
  const { isAuthenticated, userRole, logout, loading: authLoading } = useAuth();
  const [sidePanelOpen, setSidePanelOpen] = useState(true);
  const [negocios, setNegocios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // Wait for auth check to complete before redirecting
  useEffect(() => {
    if (authLoading) {
      return; // Don't redirect while auth is still loading
    }
    if (!isAuthenticated || userRole !== 'CUSTOMER') {
      navigate('/');
      return;
    }
  }, [isAuthenticated, userRole, authLoading, navigate]);

  useEffect(() => {
    const loadNegocios = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await negocioService.getAll();
        const data = Array.isArray(response?.data) ? response.data : Array.isArray(response) ? response : [];
        setNegocios(data);
      } catch (err) {
        console.error('Error cargando negocios:', err);
        setError('No se pudieron cargar las tiendas disponibles.');
      } finally {
        setLoading(false);
      }
    };
    loadNegocios();
  }, []);

  if (!isAuthenticated || userRole !== 'CUSTOMER') {
    return null;
  }

  const handleOpenNegocio = (negocio) => {
    const negocioId = negocio.business_id ?? negocio.businessId;
    if (!negocioId) return;
    navigate(`/tiendas/${encodeURIComponent(negocioId)}`);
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
              <i className="bi bi-shop me-2"></i>
              Tiendas cercanas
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
                  <p className="text-muted">Buscando tiendas disponibles…</p>
                </div>
              </div>
            ) : error ? (
              <div className="alert alert-warning" role="alert">
                {error}
              </div>
            ) : negocios.length === 0 ? (
              <div className="text-center py-5">
                <i className="bi bi-shop-window fs-1 text-muted d-block mb-3"></i>
                <p className="text-muted mb-1">Todavía no hay tiendas disponibles.</p>
                <p className="text-muted">
                  Cuando los vendedores creen sus negocios, aparecerán aquí para que puedas explorar
                  sus catálogos.
                </p>
              </div>
            ) : (
              <div className="container-fluid">
                <div className="row g-4">
                  {negocios.map((negocio) => {
                    const key = negocio.business_id ?? negocio.businessId;
                    return (
                      <div key={key} className="col-6 col-md-4 col-lg-3">
                        <BusinessCard business={negocio} onClick={() => handleOpenNegocio(negocio)} />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}


