// Ventas - Sales to Customers
import { useCallback, useEffect, useState } from 'react';
import { useBusiness } from '../../context/BusinessContext';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Sidebar from '../../components/layout/Sidebar';
import { useAuth } from '../../context/AuthContext';
import { compraService } from '../../services/api/compraService';
import RankedRoutesModal from '../../components/modals/RankedRoutesModal';

export default function Ventas() {
  const { myBusiness } = useBusiness();
  const { isAuthenticated, userRole, logout, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('ordenes');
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

  if (!isAuthenticated || userRole !== 'SELLER') {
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
              Selecciona un negocio para acceder a Ventas
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const tabs = [
    { id: 'ordenes', label: 'Órdenes de Venta', icon: 'bi-cart-check' },
    { id: 'historial', label: 'Historial', icon: 'bi-clock-history' },
    { id: 'analisis', label: 'Análisis de Ventas', icon: 'bi-graph-up' }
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
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h1 className="display-6 fw-bold">Ventas</h1>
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
                {activeTab === 'ordenes' && <OrdenesVentaTab business={myBusiness} />}
                {activeTab === 'historial' && <HistorialVentasTab business={myBusiness} />}
                {activeTab === 'analisis' && <AnalisisVentasTab business={myBusiness} />}
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

// Sub-tab: Órdenes de Venta
function OrdenesVentaTab({ business }) {
  const [viewMode, setViewMode] = useState('lista'); // 'lista' or 'mapa'
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [approvingId, setApprovingId] = useState(null);
  const [showRoutesModal, setShowRoutesModal] = useState(false);
  const [selectedCompraId, setSelectedCompraId] = useState(null);
  const negocioId = business?.business_id ?? business?.businessId;

  const formatCurrency = (value) =>
    new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(value || 0);

  const loadOrders = useCallback(async () => {
    if (!negocioId) {
      setOrders([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const response = await compraService.getItemsByNegocio(negocioId, { soloPendientes: true });
      const data = Array.isArray(response) ? response : response?.data || [];
      setOrders(data);
    } catch (err) {
      setError(err?.message || 'No se pudieron cargar las órdenes pendientes.');
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [negocioId]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleApprove = async (itemId) => {
    if (!itemId) return;
    setApprovingId(itemId);
    try {
      await compraService.approveItem(itemId, true);
      setOrders((prev) =>
        prev.filter(
          (order) => (order.purchase_item_id ?? order.purchaseItemId ?? order.id) !== itemId
        )
      );
    } catch (err) {
      setError(err?.message || 'No se pudo aprobar la orden.');
    } finally {
      setApprovingId(null);
    }
  };

  return (
    <div>
      {/* Filter Bar */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div className="d-flex gap-2 flex-grow-1 me-3">
          <input
            type="text"
            className="form-control"
            placeholder="Buscar por #orden, cliente, producto..."
            style={{ maxWidth: '300px' }}
          />
          <select className="form-select" style={{ maxWidth: '150px' }}>
            <option>Estado: Todos</option>
            <option>Pendientes</option>
            <option>Aprobadas</option>
          </select>
          <select className="form-select" style={{ maxWidth: '150px' }}>
            <option>Fecha: Hoy</option>
            <option>Esta semana</option>
            <option>Este mes</option>
          </select>
        </div>
        <div className="btn-group" role="group">
          <button
            type="button"
            className={`btn btn-outline-secondary ${viewMode === 'lista' ? 'active' : ''}`}
            onClick={() => setViewMode('lista')}
          >
            <i className="bi bi-list me-2"></i>Lista
          </button>
          <button
            type="button"
            className={`btn btn-outline-secondary ${viewMode === 'mapa' ? 'active' : ''}`}
            onClick={() => setViewMode('mapa')}
          >
            <i className="bi bi-geo-alt me-2"></i>Mapa de Entregas
          </button>
          <button
            type="button"
            className="btn btn-outline-primary"
            onClick={loadOrders}
            disabled={loading}
          >
            <i className="bi bi-arrow-clockwise me-2"></i>Actualizar
          </button>
        </div>
      </div>

      {/* Status Filter Chips */}
      <div className="d-flex gap-2 mb-4 flex-wrap">
        <button className="btn btn-outline-danger btn-sm">
          🔴 Nuevas ({orders.length})
        </button>
        <button className="btn btn-outline-secondary btn-sm">
          Todas ({orders.length})
        </button>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {loading && (
        <div className="text-center py-5">
          <div className="spinner-border text-primary mb-3" role="status">
            <span className="visually-hidden">Cargando...</span>
          </div>
          <p className="text-muted mb-0">Obteniendo órdenes pendientes…</p>
        </div>
      )}

      {!loading && orders.length === 0 && !error && (
        <div className="text-center py-5">
          <i className="bi bi-cart-check fs-1 text-muted mb-3 d-block"></i>
          <h5 className="text-muted">No hay pedidos pendientes</h5>
          <p className="text-muted">Aparecerán aquí cuando los clientes confirmen nuevas compras.</p>
        </div>
      )}

      {!loading && orders.length > 0 && (
        <div className="d-flex flex-column gap-3">
          {orders.map((order) => {
            const orderId = order.purchase_item_id ?? order.purchaseItemId ?? order.id;
            const productoNombre =
              order.product_title ??
              order.productoTitulo ??
              `Producto #${order.product_id ?? order.productId}`;
            const subtotal = order.subtotal ?? order.precioSubtotal ?? 0;
            const cantidad = order.quantity ?? 1;
            const direccion = order.delivery_address ?? order.direccionEntrega ?? 'Sin dirección';
            const cliente = order.customer_name ?? order.clienteNombre ?? 'Cliente reservado';

            return (
              <div key={orderId} className="border rounded p-3 shadow-sm">
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <p className="fw-bold mb-1">{productoNombre}</p>
                    <small className="text-muted d-block">
                      Compra #{order.purchase_id ?? order.purchaseId}
                    </small>
                    <small className="text-muted d-block">Cliente: {cliente}</small>
                    <small className="text-muted d-block">Entrega: {direccion}</small>
                  </div>
                  <div className="text-end">
                    <p className="fw-semibold mb-1">{formatCurrency(subtotal)}</p>
                    <span className="badge bg-warning text-dark">Pendiente</span>
                  </div>
                </div>
                <div className="d-flex justify-content-between align-items-center mt-3">
                  <small className="text-muted">Cantidad solicitada: {cantidad}</small>
                  <div className="d-flex gap-2">
                    <button
                      className="btn btn-outline-primary btn-sm"
                      onClick={() => {
                        setSelectedCompraId(order.purchase_id ?? order.purchaseId);
                        setShowRoutesModal(true);
                      }}
                    >
                      <i className="bi bi-map me-1"></i>Ver Rutas
                    </button>
                    <button
                      className="btn btn-success btn-sm"
                      onClick={() => handleApprove(orderId)}
                      disabled={approvingId === orderId}
                    >
                      {approvingId === orderId ? 'Confirmando...' : 'Aprobar pedido'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <RankedRoutesModal
        compraId={selectedCompraId}
        show={showRoutesModal}
        onClose={() => {
          setShowRoutesModal(false);
          setSelectedCompraId(null);
        }}
        onRouteSelected={(route) => {
          console.log('Ruta seleccionada:', route);
          // Aquí se puede guardar la ruta seleccionada o realizar alguna acción
        }}
      />
    </div>
  );
}

// Sub-tab: Historial de Ventas
function HistorialVentasTab({ business }) {
  return (
    <div>
      {/* Filters */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div className="d-flex gap-2 flex-grow-1">
          <input 
            type="text" 
            className="form-control" 
            placeholder="Buscar..."
            style={{ maxWidth: '300px' }}
          />
          <select className="form-select" style={{ maxWidth: '150px' }}>
            <option>Fecha: Este mes</option>
            <option>Esta semana</option>
            <option>Este año</option>
          </select>
        </div>
        <div className="d-flex gap-2">
          <button className="btn btn-outline-secondary">
            <i className="bi bi-download me-2"></i>Exportar CSV
          </button>
          <button className="btn btn-outline-primary">
            <i className="bi bi-file-earmark-text me-2"></i>Generar Reporte
          </button>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="row mb-4">
        <div className="col-md-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <h6 className="text-muted text-uppercase small mb-2">Total Ventas</h6>
              <h3 className="mb-0 fw-bold">€0.00</h3>
              <small className="text-muted">↑ 0% vs anterior</small>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <h6 className="text-muted text-uppercase small mb-2">Órdenes</h6>
              <h3 className="mb-0 fw-bold">0</h3>
              <small className="text-muted">↑ 0%</small>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <h6 className="text-muted text-uppercase small mb-2">Ticket Promedio</h6>
              <h3 className="mb-0 fw-bold">€0.00</h3>
              <small className="text-muted">↑ 0%</small>
            </div>
          </div>
        </div>
      </div>

      {/* Empty State */}
      <div className="text-center py-5">
        <i className="bi bi-clock-history fs-1 text-muted mb-3 d-block"></i>
        <h5 className="text-muted">No hay historial de ventas</h5>
      </div>
    </div>
  );
}

// Sub-tab: Análisis de Ventas
function AnalisisVentasTab({ business }) {
  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div className="btn-group" role="group">
          <button type="button" className="btn btn-outline-primary btn-sm">Última semana</button>
          <button type="button" className="btn btn-outline-primary btn-sm active">Último mes</button>
          <button type="button" className="btn btn-outline-primary btn-sm">Último trimestre</button>
        </div>
      </div>

      <div className="row">
        <div className="col-md-8 mb-4">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white border-bottom">
              <h5 className="mb-0">Ingresos por Día/Semana/Mes</h5>
            </div>
            <div className="card-body">
              <div className="d-flex align-items-center justify-content-center" style={{ minHeight: '300px' }}>
                <div className="text-center text-muted">
                  <i className="bi bi-graph-up fs-1 mb-3 d-block"></i>
                  <p>El gráfico de ingresos aparecerá aquí</p>
                  <small>Implementación pendiente</small>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-4 mb-4">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white border-bottom">
              <h5 className="mb-0">Productos Más Vendidos</h5>
            </div>
            <div className="card-body">
              <div className="text-center text-muted py-4">
                <i className="bi bi-bar-chart fs-1 mb-3 d-block"></i>
                <p>Top productos aparecerán aquí</p>
                <small>Implementación pendiente</small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

