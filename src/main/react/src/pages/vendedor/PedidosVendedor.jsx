// pedidos - órdenes de proveedores (compras)
import { useState } from 'react';
import { useBusiness } from '../../context/BusinessContext';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Sidebar from '../../components/layout/Sidebar';
import { useAuth } from '../../context/AuthContext';
import Modal from '../../components/ui/Modal';
import NewPedidoModal from '../../components/modals/NewPedidoModal';
import OrdenesCompraTab from './components/OrdenesCompraTab';
import ProveedoresTab from './components/ProveedoresTab';
import HistorialPedidosTab from './components/HistorialPedidosTab';

export default function PedidosVendedor() {
  const { myBusiness } = useBusiness();
  const { isAuthenticated, userRole, logout, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('ordenes');
  const [sidePanelOpen, setSidePanelOpen] = useState(true);
  const [newPedidoModalOpen, setNewPedidoModalOpen] = useState(false);
  const [selectedProveedor, setSelectedProveedor] = useState(null);

  // espera a que la verificación de autenticación se complete antes de redirigir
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
            <div className="alert alert-warning">
              Selecciona un negocio para acceder a Pedidos
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const tabs = [
    { id: 'ordenes', label: 'Órdenes de Compra', icon: 'bi-cart-check' },
    { id: 'proveedores', label: 'Proveedores', icon: 'bi-truck' },
    { id: 'historial', label: 'Historial de Pedidos', icon: 'bi-clock-history' }
  ];

  const handleNewPedidoSuccess = () => {
    setNewPedidoModalOpen(false);
    setSelectedProveedor(null);
    // la actualización será manejada por los tabs individuales
  };

  const handleOpenNewPedido = (proveedor = null) => {
    setSelectedProveedor(proveedor);
    setNewPedidoModalOpen(true);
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
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h1 className="display-6 fw-bold">Pedidos</h1>
              <button 
                className="btn btn-primary"
                onClick={() => handleOpenNewPedido()}
              >
                <i className="bi bi-plus-circle me-2"></i>
                Nuevo Pedido a Proveedor
              </button>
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
                {activeTab === 'ordenes' && <OrdenesCompraTab business={myBusiness} />}
                {activeTab === 'proveedores' && <ProveedoresTab business={myBusiness} onNewOrder={handleOpenNewPedido} />}
                {activeTab === 'historial' && <HistorialPedidosTab business={myBusiness} />}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* New Pedido Modal */}
      {newPedidoModalOpen && (
        <Modal isOpen={newPedidoModalOpen} handleClose={() => {
          setNewPedidoModalOpen(false);
          setSelectedProveedor(null);
        }}>
          <NewPedidoModal 
            business={myBusiness}
            proveedor={selectedProveedor}
            onClose={() => {
              setNewPedidoModalOpen(false);
              setSelectedProveedor(null);
            }}
            onSuccess={handleNewPedidoSuccess}
          />
        </Modal>
      )}
    </DashboardLayout>
  );
}
