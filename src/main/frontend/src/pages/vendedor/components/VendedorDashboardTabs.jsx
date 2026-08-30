// Right Panel: Context-Sensitive Dashboard with Tabs for Vendedor
import { useState, useEffect } from 'react';

export default function VendedorDashboardTabs({ selectedBusiness }) {
  const [activeTab, setActiveTab] = useState('pedidos'); // Default to pedidos

  const tabs = [
    { id: 'mapa', label: 'Mapa de Mi Tienda', icon: 'bi-geo-alt' },
    { id: 'pedidos', label: 'Pedidos Pendientes', icon: 'bi-cart-check' },
    { id: 'catalogo', label: 'Catálogo Rápido', icon: 'bi-grid' },
    { id: 'estadisticas', label: 'Estadísticas', icon: 'bi-graph-up' }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'mapa':
        return <MapaTiendaTab selectedBusiness={selectedBusiness} />;
      case 'pedidos':
        return <PedidosPendientesTab selectedBusiness={selectedBusiness} />;
      case 'catalogo':
        return <CatalogoRapidoTab selectedBusiness={selectedBusiness} />;
      case 'estadisticas':
        return <EstadisticasTab selectedBusiness={selectedBusiness} />;
      default:
        return <PedidosPendientesTab selectedBusiness={selectedBusiness} />;
    }
  };

  return (
    <div className="h-100 d-flex flex-column bg-white" style={{ width: '55%', minWidth: '500px' }}>
      {/* Tabs Header */}
      <div className="border-bottom">
        <ul className="nav nav-tabs nav-tabs-custom px-3" style={{ borderBottom: 'none' }}>
          {tabs.map(tab => (
            <li className="nav-item" key={tab.id}>
              <button
                className={`nav-link ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  border: 'none',
                  borderBottom: activeTab === tab.id ? '3px solid #0d6efd' : '3px solid transparent',
                  borderRadius: 0,
                  color: activeTab === tab.id ? '#0d6efd' : '#6c757d',
                  fontWeight: activeTab === tab.id ? '600' : '400',
                  padding: '12px 16px'
                }}
              >
                <i className={`bi ${tab.icon} me-2`}></i>
                {tab.label}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Tab Content */}
      <div className="flex-grow-1 overflow-y-auto p-4">
        {renderTabContent()}
      </div>
    </div>
  );
}

// Tab Components
function MapaTiendaTab({ selectedBusiness }) {
  if (!selectedBusiness) {
    return (
      <div className="text-center py-5">
        <p className="text-muted">Selecciona un negocio para ver el mapa</p>
      </div>
    );
  }

  return (
    <div className="h-100">
      <h5 className="mb-3">Ubicación de Mi Tienda</h5>
      <div className="border rounded" style={{ height: '500px' }}>
        {/* TODO: Integrate map with store location pin and delivery radius */}
        <div className="h-100 d-flex align-items-center justify-content-center bg-light">
          <div className="text-center">
            <i className="bi bi-geo-alt fs-1 text-muted mb-3"></i>
            <p className="text-muted">Mapa con ubicación de la tienda</p>
            <small className="text-muted">
              Lat: {selectedBusiness.latitude || 'N/A'}, 
              Lng: {selectedBusiness.longitude || 'N/A'}
            </small>
          </div>
        </div>
      </div>
      <div className="mt-3">
        <p className="mb-2">
          <strong>Dirección:</strong> {selectedBusiness.address || 'No especificada'}
        </p>
        <p className="mb-0">
          <strong>Radio de entrega:</strong> <span className="text-muted">(Configurar en Configuración)</span>
        </p>
      </div>
    </div>
  );
}

function PedidosPendientesTab({ selectedBusiness }) {
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(true);

  // TODO: Fetch real pedidos from API
  useEffect(() => {
    if (selectedBusiness) {
      // Fetch pedidos pendientes
      setLoading(false);
    }
  }, [selectedBusiness]);

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h5 className="mb-0">Pedidos Pendientes</h5>
        <span className="badge bg-primary">{pedidos.length} pendientes</span>
      </div>

      {pedidos.length === 0 ? (
        <div className="text-center py-5">
          <i className="bi bi-inbox fs-1 text-muted mb-3"></i>
          <p className="text-muted">No hay pedidos pendientes</p>
        </div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {pedidos.map((pedido, index) => (
            <div key={index} className="card border shadow-sm">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <div>
                    <h6 className="mb-1">Pedido #{pedido.id || index + 1}</h6>
                    <small className="text-muted">
                      <i className="bi bi-clock me-1"></i>
                      {pedido.order_date || 'Hace unos momentos'}
                    </small>
                  </div>
                  <span className={`badge ${
                    pedido.status === 'PENDIENTE' ? 'bg-warning' :
                    pedido.status === 'EN_PREPARACION' ? 'bg-info' :
                    'bg-success'
                  }`}>
                    {pedido.status || 'PENDIENTE'}
                  </span>
                </div>

                <div className="mb-3">
                  <p className="mb-1">
                    <strong>Cliente:</strong> {pedido.customer_name || 'Cliente'}
                  </p>
                  <p className="mb-1 text-muted small">
                    <i className="bi bi-geo-alt me-1"></i>
                    {pedido.delivery_address || 'Dirección no especificada'}
                  </p>
                  {pedido.distancia && (
                    <p className="mb-0 text-muted small">
                      <i className="bi bi-signpost me-1"></i>
                      {pedido.distancia} km
                    </p>
                  )}
                </div>

                <div className="mb-3">
                  <strong>Items:</strong>
                  <ul className="mb-0 mt-2">
                    {pedido.items?.map((item, i) => (
                      <li key={i} className="small">
                        {item.quantity}x {item.product_title} - €{item.unit_price}
                      </li>
                    )) || <li className="small text-muted">Sin items</li>}
                  </ul>
                </div>

                <div className="d-flex justify-content-between align-items-center">
                  <h5 className="mb-0 text-primary">
                    Total: €{pedido.total_price || '0.00'}
                  </h5>
                  <div className="d-flex gap-2">
                    <button className="btn btn-sm btn-success">
                      <i className="bi bi-check me-1"></i>
                      Aceptar
                    </button>
                    <button className="btn btn-sm btn-outline-danger">
                      <i className="bi bi-x me-1"></i>
                      Rechazar
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function CatalogoRapidoTab({ selectedBusiness }) {
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);

  // TODO: Fetch productos from API
  useEffect(() => {
    if (selectedBusiness) {
      // Fetch productos
      setLoading(false);
    }
  }, [selectedBusiness]);

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h5 className="mb-0">Catálogo Rápido</h5>
        <button className="btn btn-sm btn-primary">
          <i className="bi bi-plus-circle me-1"></i>
          Agregar Producto
        </button>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Cargando...</span>
          </div>
        </div>
      ) : productos.length === 0 ? (
        <div className="text-center py-5">
          <i className="bi bi-box-seam fs-1 text-muted mb-3"></i>
          <p className="text-muted">No hay productos en el catálogo</p>
          <button className="btn btn-primary mt-2">
            <i className="bi bi-plus-circle me-2"></i>
            Agregar Primer Producto
          </button>
        </div>
      ) : (
        <div className="row g-3">
          {productos.map((producto, index) => (
            <div key={index} className="col-md-6 col-lg-4">
              <div className="card h-100 border shadow-sm">
                {producto.imageUrl && (
                  <img 
                    src={producto.imageUrl} 
                    alt={producto.title}
                    className="card-img-top"
                    style={{ height: '120px', objectFit: 'cover' }}
                  />
                )}
                <div className="card-body">
                  <h6 className="card-title mb-2">{producto.title || 'Producto'}</h6>
                  <p className="text-muted small mb-2">€{producto.price || '0.00'}</p>
                  
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <div className="form-check form-switch">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        role="switch"
                        defaultChecked={producto.activo}
                        style={{ cursor: 'pointer' }}
                      />
                      <label className="form-check-label small">
                        {producto.activo ? 'Activo' : 'Inactivo'}
                      </label>
                    </div>
                    {producto.stock !== undefined && (
                      <span className={`badge ${
                        producto.stock > 10 ? 'bg-success' :
                        producto.stock > 0 ? 'bg-warning' : 'bg-danger'
                      }`}>
                        Stock: {producto.stock}
                      </span>
                    )}
                  </div>

                  <div className="d-grid gap-1">
                    <button className="btn btn-sm btn-outline-primary">
                      <i className="bi bi-pencil me-1"></i>
                      Editar
                    </button>
                    {producto.stock === 0 && (
                      <button className="btn btn-sm btn-outline-danger">
                        <i className="bi bi-x-circle me-1"></i>
                        Producto Agotado
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function EstadisticasTab({ selectedBusiness }) {
  return (
    <div>
      <h5 className="mb-4">Estadísticas</h5>
      <div className="row g-4">
        <div className="col-md-6">
          <div className="card border shadow-sm">
            <div className="card-body">
              <h6 className="card-title">Ventas del Día</h6>
              <div className="text-center py-4">
                <p className="text-muted">Gráfico de ventas aparecerá aquí</p>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-6">
          <div className="card border shadow-sm">
            <div className="card-body">
              <h6 className="card-title">Productos Más Vendidos</h6>
              <div className="text-center py-4">
                <p className="text-muted">Lista de productos aparecerá aquí</p>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-6">
          <div className="card border shadow-sm">
            <div className="card-body">
              <h6 className="card-title">Horas Pico</h6>
              <div className="text-center py-4">
                <p className="text-muted">Gráfico de horas pico aparecerá aquí</p>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-6">
          <div className="card border shadow-sm">
            <div className="card-body">
              <h6 className="card-title">Tendencias de Ingresos</h6>
              <div className="text-center py-4">
                <p className="text-muted">Gráfico de tendencias aparecerá aquí</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

