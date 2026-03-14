import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Sidebar from '../../components/layout/Sidebar';
import ProductCard from '../../components/cards/ProductCard';
import { useAuth } from '../../context/AuthContext';
import { clienteService } from '../../services/api/clienteService';

function Favoritos() {
  const { isAuthenticated, userRole, logout, loading: authLoading } = useAuth();
  const [sidePanelOpen, setSidePanelOpen] = useState(true);
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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
    if (!isAuthenticated) return;

    const loadFavoritos = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await clienteService.getFavoritos();
        setProductos(Array.isArray(response) ? response : []);
      } catch (err) {
        console.error('Error cargando favoritos:', err);
        setError('No se pudieron cargar tus favoritos');
      } finally {
        setLoading(false);
      }
    };

    loadFavoritos();
  }, [isAuthenticated]);

  if (!isAuthenticated || userRole !== 'CLIENTE') {
    return null;
  }

  return (
    <DashboardLayout isAuthenticated={isAuthenticated} userRole={userRole} onLogout={logout}>
      <div className="d-flex h-100">
        <Sidebar isOpen={sidePanelOpen} onClose={() => setSidePanelOpen(false)} />
        <div
          className="flex-grow-1 d-flex flex-column"
          style={{
            width: sidePanelOpen ? 'calc(100% - 280px)' : '100%',
            transition: 'width 0.3s ease',
            overflow: 'hidden'
          }}
        >
          <div className="bg-white border-bottom p-3 d-flex align-items-center justify-content-between" style={{ flexShrink: 0 }}>
            <h2 className="h4 mb-0">
              <i className="bi bi-heart-fill text-danger me-2"></i>
              Mis Favoritos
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
              <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '300px' }}>
                <div className="text-center">
                  <div className="spinner-border text-primary mb-3" role="status">
                    <span className="visually-hidden">Cargando...</span>
                  </div>
                  <p className="text-muted">Cargando tus productos favoritos…</p>
                </div>
              </div>
            ) : error ? (
              <div className="alert alert-warning" role="alert">
                {error}
              </div>
            ) : productos.length === 0 ? (
              <div className="text-center py-5">
                <i className="bi bi-heart fs-1 text-muted d-block mb-3"></i>
                <p className="text-muted mb-1">Todavía no tienes productos en favoritos.</p>
                <p className="text-muted">Pulsa en la estrellita de los productos que te interesan para guardarlos aquí.</p>
              </div>
            ) : (
              <div className="container-fluid">
                <div className="row g-4">
                  {productos.map((product) => (
                    <div
                      key={product.productoId || product.codigo || product.id}
                      className="col-6 col-md-4 col-lg-3"
                    >
                      <ProductCard product={product} />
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

export default Favoritos;


