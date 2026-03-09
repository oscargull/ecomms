// Inventario - Internal Stock Management
import { useState, useEffect } from 'react';
import { useBusiness } from '../../context/BusinessContext';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Sidebar from '../../components/layout/Sidebar';
import { useAuth } from '../../context/AuthContext';
import { negocioService } from '../../services/api/negocioService';

export default function Inventario() {
  const { myBusiness } = useBusiness();
  const { isAuthenticated, userRole, logout, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState('table'); // 'table' or 'cards'
  const [sidePanelOpen, setSidePanelOpen] = useState(true);
  const [inventario, setInventario] = useState([]);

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
            <div className="alert alert-warning">
              Selecciona un negocio para acceder a Inventario
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  useEffect(() => {
    loadInventario();
  }, []);

  const loadInventario = async () => {
    try {
      const data = await negocioService.getInventoryByNegocio(myBusiness.negocio_id);
      console.log(data);
      setInventario(data || []);
    } catch (error) {
      console.error('Error loading inventario:', error);
    }
  };

  const products = Array.isArray(inventario?.data)
    ? inventario.data
    : Array.isArray(inventario)
      ? inventario
      : [];

  const formatCurrency = (value) => {
    if (value === null || value === undefined) return '—';
    const numericValue = typeof value === 'number' ? value : Number(value);
    if (Number.isNaN(numericValue)) {
      return value;
    }
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR'
    }).format(numericValue);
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
              <h1 className="display-6 fw-bold">Inventario</h1>
            </div>

            <div className="card border-0 shadow-sm">
              <div className="card-body">
                {/* Filter/Actions Bar */}
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <div className="d-flex gap-2 flex-grow-1 me-3">
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="Buscar productos..."
                  style={{ maxWidth: '300px' }}
                />
                <select className="form-select" style={{ maxWidth: '150px' }}>
                  <option>Categoría: Todas</option>
                </select>
                <select className="form-select" style={{ maxWidth: '150px' }}>
                  <option>Stock: Todos</option>
                  <option>Stock bajo</option>
                  <option>Sin stock</option>
                  <option>Sobrestockado</option>
                </select>
                <select className="form-select" style={{ maxWidth: '150px' }}>
                  <option>Proveedor: Todos</option>
                </select>
              </div>
              <div className="d-flex gap-2">
                <div className="btn-group" role="group">
                  <button
                    type="button"
                    className={`btn btn-outline-secondary ${viewMode === 'table' ? 'active' : ''}`}
                    onClick={() => setViewMode('table')}
                  >
                    <i className="bi bi-table me-2"></i>Tabla
                  </button>
                  <button
                    type="button"
                    className={`btn btn-outline-secondary ${viewMode === 'cards' ? 'active' : ''}`}
                    onClick={() => setViewMode('cards')}
                  >
                    <i className="bi bi-grid me-2"></i>Tarjetas
                  </button>
                </div>
                <button className="btn btn-outline-secondary">
                  <i className="bi bi-upload me-2"></i>Importar CSV
                </button>
                <button className="btn btn-outline-secondary">
                  <i className="bi bi-download me-2"></i>Exportar
                </button>
                <button className="btn btn-primary">
                  <i className="bi bi-plus-circle me-2"></i>
                  Añadir Producto al Inventario
                </button>
                  </div>
                </div>

                {/* Table View */}
                {viewMode === 'table' && (
                  <div className="table-responsive">
                    <table className="table table-hover">
                      <thead>
                        <tr>
                          <th style={{ width: '50px' }}></th>
                          <th>Imagen</th>
                          <th>Nombre</th>
                          <th>SKU</th>
                          <th>Categoría</th>
                          <th>Precio</th>
                          <th>Marca</th>
                          <th>Stock</th>
                          <th style={{ width: '100px' }}>Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {products.length === 0 ? (
                          <tr>
                            <td colSpan="9" className="text-center py-5 text-muted">
                              <i className="bi bi-clipboard-data fs-1 mb-3 d-block"></i>
                              <p>No hay productos en inventario</p>
                              <button className="btn btn-primary btn-sm">
                                <i className="bi bi-plus-circle me-2"></i>
                                Añadir Primer Producto
                              </button>
                            </td>
                          </tr>
                        ) : (
                          products.map((product) => (
                            <tr key={product.productoId || product.codigo}>
                              <td>
                                <input type="checkbox" className="form-check-input" />
                              </td>
                              <td>
                                <img
                                  src={product.urlImagen || 'https://via.placeholder.com/80x80?text=Producto'}
                                  alt={product.titulo}
                                  className="rounded"
                                  style={{ width: '60px', height: '60px', objectFit: 'cover' }}
                                />
                              </td>
                              <td className="fw-semibold">{product.titulo}</td>
                              <td>{product.codigo || '—'}</td>
                              <td>{product.categoria || '—'}</td>
                              <td>{formatCurrency(product.precio)}</td>
                              <td>{product.marca || '—'}</td>
                              {/*<td>{product.cantidad || '—'}</td>*/}
                              <td>
                                <div className="btn-group btn-group-sm">
                                  <button className="btn btn-outline-secondary">
                                    <i className="bi bi-pencil"></i>
                                  </button>
                                  <button className="btn btn-outline-danger">
                                    <i className="bi bi-trash"></i>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Card View */}
                {viewMode === 'cards' && (
                  <>
                    {products.length === 0 ? (
                      <div className="text-center py-5">
                        <i className="bi bi-clipboard-data fs-1 text-muted mb-3 d-block"></i>
                        <h5 className="text-muted">No hay productos en inventario</h5>
                        <p className="text-muted">Añade productos para gestionar tu stock</p>
                        <button className="btn btn-primary">
                          <i className="bi bi-plus-circle me-2"></i>
                          Añadir Primer Producto
                        </button>
                      </div>
                    ) : (
                      <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-4">
                        {products.map((product) => (
                          <div className="col" key={product.productoId || product.codigo}>
                            <div className="card h-100 shadow-sm border-0">
                              <div className="card-img-top position-relative" style={{ height: '180px', overflow: 'hidden' }}>
                                <img
                                  src={product.urlImagen || 'https://via.placeholder.com/300x180?text=Producto'}
                                  alt={product.titulo}
                                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                />
                                {product.categoria && (
                                  <span className="badge bg-primary position-absolute top-0 end-0 m-3">
                                    {product.categoria}
                                  </span>
                                )}
                              </div>
                              <div className="card-body d-flex flex-column">
                                <div className="d-flex justify-content-between align-items-start mb-2">
                                  <div>
                                    <h5 className="card-title mb-1">{product.titulo}</h5>
                                    <small className="text-muted">SKU: {product.codigo || '—'}</small>
                                  </div>
                                  <span className="fw-bold text-primary">{formatCurrency(product.precio)}</span>
                                </div>
                                <p className="text-muted flex-grow-1" style={{ minHeight: '48px' }}>
                                  {product.descripcion?.slice(0, 120) || 'Sin descripción disponible'}
                                  {product.descripcion && product.descripcion.length > 120 ? '…' : ''}
                                </p>
                                <div className="d-flex justify-content-between align-items-center mt-3">
                                  <div>
                                    <span className="badge bg-light text-dark me-2">
                                      {product.marca || 'Marca desconocida'}
                                    </span>
                                    {/*<span className="badge bg-light text-dark">
                                      Stock: {product.cantidad || '—'}
                                    </span>*/}
                                  </div>
                                  <div className="btn-group btn-group-sm">
                                    <button className="btn btn-outline-secondary">
                                      <i className="bi bi-pencil"></i>
                                    </button>
                                    <button className="btn btn-outline-danger">
                                      <i className="bi bi-trash"></i>
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

