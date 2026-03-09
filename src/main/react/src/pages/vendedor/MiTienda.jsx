// Mi Tienda - Storefront Management
import { useState } from 'react';
import { useBusiness } from '../../context/BusinessContext';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Sidebar from '../../components/layout/Sidebar';
import { useAuth } from '../../context/AuthContext';
import ProductosEnVentaTab from './components/mi-tienda/ProductosEnVentaTab';
import InformacionTiendaTab from './components/mi-tienda/InformacionTiendaTab';
import AjustesVentaTab from './components/mi-tienda/AjustesVentaTab';

export default function MiTienda() {
  const { myBusiness } = useBusiness();
  const { isAuthenticated, userRole, logout, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('productos');
  const [sidePanelOpen, setSidePanelOpen] = useState(true);

  // Wait for auth check to complete before redirecting
  if (authLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || userRole !== 'VENDEDOR') {
    navigate('/');
    return null;
  }

  if (!myBusiness) {
    return (
      <DashboardLayout isAuthenticated={isAuthenticated} userRole={userRole} onLogout={logout}>
        <div className="d-flex h-100">
          <Sidebar isOpen={sidePanelOpen} onClose={() => setSidePanelOpen(false)} />
          <div className="flex-grow-1 p-4">
            <div className="alert alert-warning mb-0">
              Selecciona un negocio para acceder a Mi Tienda
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const tabs = [
    { id: 'productos', label: 'Productos en Venta', icon: 'bi-box-seam' },
    { id: 'informacion', label: 'Información de Tienda', icon: 'bi-info-circle' },
    { id: 'ajustes', label: 'Ajustes de Venta', icon: 'bi-sliders' }
  ];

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
          <div className="bg-white border-bottom p-3 d-flex align-items-center" style={{ flexShrink: 0 }}>
            <button
              className="btn btn-outline-secondary me-3"
              onClick={() => setSidePanelOpen(!sidePanelOpen)}
            >
              <i className={`bi bi-${sidePanelOpen ? 'chevron-left' : 'list'}`}></i>
            </button>
          </div>
          <div className="flex-grow-1 overflow-auto p-4">
            {/* Header Section - se reutilizará el diseño para vista pública de tienda */}
            <div className="card border-0 shadow-sm mb-4">
              <div className="card-body">
                <div className="d-flex align-items-center justify-content-between flex-wrap gap-3">
                  <div className="d-flex align-items-center">
                    {myBusiness.imagen_url ? (
                      <img
                        src={myBusiness.imagen_url}
                        alt={myBusiness.nombre}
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
                      <h4 className="mb-1 fw-bold">{myBusiness.nombre || 'Mi Negocio'}</h4>
                      <small className="text-muted d-block">
                        {myBusiness.direccion || 'Sin dirección'}
                      </small>
                      {myBusiness.horario && (
                        <small className="text-muted d-block">
                          <i className="bi bi-clock me-1"></i>
                          {myBusiness.horario}
                        </small>
                      )}
                    </div>
                  </div>
                  <div className="d-flex align-items-center gap-3">
                    <div className="d-flex flex-column text-end">
                      {typeof myBusiness.rating === 'number' && (
                        <small className="text-muted">
                          <i className="bi bi-star-fill text-warning me-1"></i>
                          {myBusiness.rating.toFixed(1)}{' '}
                          <span className="text-muted">
                            ({myBusiness.total_ratings ?? 0})
                          </span>
                        </small>
                      )}
                      {myBusiness.precio_nivel && (
                        <small className="text-muted">
                          <i className="bi bi-tag me-1"></i>
                          {myBusiness.precio_nivel}
                        </small>
                      )}
                    </div>
                    <div className="d-flex align-items-center">
                      <span className="fw-semibold me-2">Estado:</span>
                      <span
                        className={`badge px-3 py-2 ${
                          myBusiness.activo ? 'bg-success' : 'bg-secondary'
                        }`}
                      >
                        {myBusiness.activo ? 'Abierto' : 'Cerrado'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Sub-tabs */}
            <div className="card border-0 shadow-sm">
              <div className="card-header bg-white border-bottom">
                <ul className="nav nav-tabs card-header-tabs">
                  {tabs.map(tab => (
                    <li key={tab.id} className="nav-item">
                      <button
                        className={`nav-link ${activeTab === tab.id ? 'active' : ''}`}
                        onClick={() => setActiveTab(tab.id)}
                      >
                        <i className={`bi ${tab.icon} me-2`}></i>
                        {tab.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="card-body">
                {activeTab === 'productos' && <ProductosEnVentaTab business={myBusiness} />}
                {activeTab === 'informacion' && <InformacionTiendaTab business={myBusiness} />}
                {activeTab === 'ajustes' && <AjustesVentaTab business={myBusiness} />}
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

