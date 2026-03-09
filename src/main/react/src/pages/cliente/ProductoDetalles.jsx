import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Sidebar from '../../components/layout/Sidebar';
import { useAuth } from '../../context/AuthContext';
import { useCliente } from '../../context/ClienteContext';
import { productService } from '../../services/api/productService';
import { clienteService } from '../../services/api/clienteService';
import { deriveProductKey, storePreferences } from '../../utils/storePreferences';

function ProductoDetalles() {
  const { codigo } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, userRole, logout } = useAuth();
  const { addToCarrito } = useCliente();
  const [sidePanelOpen, setSidePanelOpen] = useState(true);
  const productSnapshot = location.state?.productSnapshot;

  const [producto, setProducto] = useState(productSnapshot || null);
  const [tiendas, setTiendas] = useState([]);
  const [loadingProducto, setLoadingProducto] = useState(!productSnapshot);
  const [loadingTiendas, setLoadingTiendas] = useState(true);
  const [productoError, setProductoError] = useState(null);
  const [tiendasError, setTiendasError] = useState(null);
  const [selectedStore, setSelectedStore] = useState(null);
  const [isFavorito, setIsFavorito] = useState(false);
  const [loadingFavorito, setLoadingFavorito] = useState(false);

  const productPreferenceKey = useMemo(() => {
    if (producto && Object.keys(producto).length > 0) {
      return deriveProductKey(producto);
    }
    if (codigo) {
      return deriveProductKey({ codigo });
    }
    return null;
  }, [producto, codigo]);

  const productoId = producto?.productoId || null;

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (!codigo) return;
    let isMounted = true;
    setLoadingProducto(true);
    setProductoError(null);
    productService.getById(codigo)
      .then((data) => {
        if (isMounted) {
          setProducto(data);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setProductoError(err?.message || 'No se pudo cargar el producto');
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoadingProducto(false);
        }
      });
    return () => {
      isMounted = false;
    };
  }, [codigo]);

  useEffect(() => {
    let isMounted = true;
    const fetchEstadoFavorito = async () => {
      if (!productoId) return;
      try {
        const resp = await clienteService.isFavorito(productoId);
        if (isMounted && resp && typeof resp.favorito === 'boolean') {
          setIsFavorito(resp.favorito);
        }
      } catch (err) {
        console.debug('No se pudo comprobar estado favorito en detalles', err);
      }
    };
    fetchEstadoFavorito();
    return () => {
      isMounted = false;
    };
  }, [productoId]);

  const handleToggleFavorito = async () => {
    if (!productoId || loadingFavorito) return;
    try {
      setLoadingFavorito(true);
      if (isFavorito) {
        await clienteService.removeFromFavoritos(productoId);
        setIsFavorito(false);
      } else {
        await clienteService.addToFavoritos(productoId);
        setIsFavorito(true);
      }
    } catch (err) {
      console.error('Error toggling favorito en detalles:', err);
    } finally {
      setLoadingFavorito(false);
    }
  };

  useEffect(() => {
    if (!productPreferenceKey) return;
    const stored = storePreferences.get(productPreferenceKey);
    if (stored) {
      setSelectedStore(stored);
    } else {
      setSelectedStore(null);
    }
  }, [productPreferenceKey]);

  const handleStoreSelect = (store) => {
    if (!productPreferenceKey || !store) return;
    const preference = {
      negocioId: store.negocioId,
      nombreNegocio: store.nombreNegocio,
      precioVenta: store.precioVenta ?? null,
      ciudad: store.ciudad ?? null
    };
    storePreferences.set(productPreferenceKey, preference);
    setSelectedStore(preference);
  };

  const handleAddToCart = () => {
    if (!producto) return;
    
    // Preparar el producto con información de la tienda seleccionada si existe
    const productToAdd = {
      ...producto,
      // Incluir información de la tienda seleccionada si está disponible
      ...(selectedStore && {
        selectedStore: {
          negocioId: selectedStore.negocioId,
          nombreNegocio: selectedStore.nombreNegocio,
          precioVenta: selectedStore.precioVenta
        }
      })
    };
    
    addToCarrito(productToAdd);
  };

  useEffect(() => {
    if (!codigo) return;
    let isMounted = true;
    setLoadingTiendas(true);
    setTiendasError(null);
    productService.fetchTiendasDisponibles(codigo)
      .then((data) => {
        if (isMounted) {
          setTiendas(Array.isArray(data) ? data : []);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setTiendasError(err?.message || 'No se pudo cargar la disponibilidad');
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoadingTiendas(false);
        }
      });
    return () => {
      isMounted = false;
    };
  }, [codigo]);

  if (!isAuthenticated) {
    return null;
  }

  const renderProductoSection = () => {
    if (!producto && loadingProducto) {
      return (
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
          <div className="text-center">
            <div className="spinner-border text-primary mb-3" role="status">
              <span className="visually-hidden">Cargando...</span>
            </div>
            <p className="text-muted">Buscando detalles del producto…</p>
          </div>
        </div>
      );
    }

    if (productoError && !producto) {
      return (
        <div className="alert alert-danger">
          <strong>Error:</strong> {productoError}
        </div>
      );
    }

    if (!producto) {
      return null;
    }

    return (
      <div className="card shadow-sm border-0">
        <div className="card-body">
          <div className="text-center mb-4 position-relative">
            <img
              src={
                producto.urlImagen ||
                producto.image_url ||
                producto.image_small_url ||
                'https://via.placeholder.com/400x300?text=Producto'
              }
              alt={producto.titulo || producto.product_name || 'Producto'}
              className="img-fluid rounded"
              style={{ maxHeight: '320px', objectFit: 'cover' }}
            />
            {productoId && (
              <button
                className="btn btn-light btn-sm position-absolute top-0 end-0 m-2 rounded-circle"
                style={{
                  width: '40px',
                  height: '40px',
                  padding: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                  backgroundColor: 'rgba(255,255,255,0.9)',
                  borderColor: 'transparent'
                }}
                onClick={handleToggleFavorito}
                aria-label={isFavorito ? 'Quitar de favoritos' : 'Añadir a favoritos'}
                disabled={loadingFavorito}
              >
                <i
                  className={`bi ${isFavorito ? 'bi-star-fill' : 'bi-star'}`}
                  style={{ color: isFavorito ? '#facc15' : '#6b7280', fontSize: '1.2rem' }}
                ></i>
              </button>
            )}
          </div>
          <h3 className="fw-bold">
            {producto.titulo || producto.product_name || producto.title || 'Producto sin nombre'}
          </h3>
          {producto.marca && (
            <p className="text-muted mb-2">
              <i className="bi bi-shop me-2"></i>
              {producto.marca}
            </p>
          )}
          <p className="text-muted">{producto.descripcion || producto.ingredients_text || 'Sin descripción disponible.'}</p>
          <div className="d-flex flex-wrap gap-2 mt-3">
            {producto.categoria && <span className="badge bg-secondary">{producto.categoria}</span>}
            {/* {producto.nutriScore && (
              <span className="badge bg-info text-dark">Nutri-Score {producto.nutriScore.toUpperCase()}</span>
            )}
            {producto.ecoscore && (
              <span className="badge bg-success text-dark">Eco-Score {producto.ecoscore.toUpperCase()}</span>
            )} */}
          </div>
          <div className="mt-4">
            <h4 className="text-primary mb-3">
              {selectedStore?.precioVenta
                ? new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(selectedStore.precioVenta)
                : producto.precio
                ? new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(producto.precio)
                : 'Consultar precio en tiendas'}
            </h4>
            <button
              className="btn btn-primary btn-lg w-100"
              onClick={handleAddToCart}
              disabled={!producto}
            >
              <i className="bi bi-cart-plus me-2"></i>
              Añadir al carrito
            </button>
            {!selectedStore && (
              <p className="text-muted small mt-2 mb-0">
                <i className="bi bi-info-circle me-1"></i>
                Selecciona una tienda para ver el precio exacto
              </p>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderTiendasSection = () => {
    if (loadingTiendas) {
      return (
        <div className="d-flex justify-content-center align-items-center flex-grow-1">
          <div className="text-center">
            <div className="spinner-border text-primary mb-3" role="status">
              <span className="visually-hidden">Cargando...</span>
            </div>
            <p className="text-muted">Cargando disponibilidad…</p>
          </div>
        </div>
      );
    }

    if (tiendasError) {
      return (
        <div className="alert alert-warning">
          <strong>Atención:</strong> {tiendasError}
        </div>
      );
    }

    if (!tiendas.length) {
      return (
        <div className="text-center text-muted py-5">
          <i className="bi bi-shop-window fs-1 d-block mb-2"></i>
          <p>No tenemos tiendas con este producto todavía.</p>
        </div>
      );
    }

    return (
      <div className="list-group list-group-flush flex-grow-1 overflow-auto">
        {selectedStore && (
          <div className="alert alert-success d-flex justify-content-between align-items-center mb-3">
            <div>
              <strong>Tienda preferida:</strong> {selectedStore.nombreNegocio}
            </div>
            <span className="badge bg-light text-success">
              #{selectedStore.negocioId}
            </span>
          </div>
        )}
        {tiendas.map((store) => {
          const isSelected = selectedStore?.negocioId === store.negocioId;
          return (
          <div key={store.negocioId} className="list-group-item px-0 py-3">
            <div className="d-flex gap-3">
              <div className="flex-shrink-0">
                <img
                  src={store.imagenUrl || 'https://via.placeholder.com/80x80?text=Tienda'}
                  alt={store.nombreNegocio}
                  className="rounded"
                  style={{ width: '80px', height: '80px', objectFit: 'cover' }}
                />
              </div>
              <div className="flex-grow-1">
                <div className="d-flex justify-content-between">
                  <div>
                    <h5 className="mb-1">{store.nombreNegocio}</h5>
                    <p className="text-muted mb-1">
                      {store.direccion} {store.ciudad && `- ${store.ciudad}`}
                    </p>
                    <div className="d-flex flex-wrap gap-2">
                      {store.telefono && (
                        <span className="text-muted">
                          <i className="bi bi-telephone me-1"></i>
                          {store.telefono}
                        </span>
                      )}
                      {store.sitioWeb && (
                        <a href={store.sitioWeb} target="_blank" rel="noreferrer" className="text-decoration-none">
                          <i className="bi bi-globe me-1"></i>Sitio web
                        </a>
                      )}
                    </div>
                  </div>
                  <div className="text-end">
                    {store.precioVenta && (
                      <p className="fw-bold text-primary mb-1">
                        {new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(store.precioVenta)}
                      </p>
                    )}
                    <span className={`badge ${store.cantidad > (store.cantidadMinima || 0) ? 'bg-success' : 'bg-warning text-dark'}`}>
                      Stock: {store.cantidad ?? 'N/D'}
                    </span>
                    <div className="mt-3">
                      <button
                        className={`btn btn-sm ${isSelected ? 'btn-success' : 'btn-outline-primary'}`}
                        onClick={() => handleStoreSelect(store)}
                      >
                        {isSelected ? (
                          <>
                            <i className="bi bi-check-circle me-1"></i>
                            Seleccionada
                          </>
                        ) : (
                          <>
                            <i className="bi bi-shop me-1"></i>
                            Elegir tienda
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )})}
      </div>
    );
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
          <div className="bg-white border-bottom p-3 d-flex align-items-center justify-content-between" style={{ flexShrink: 0 }}>
            <div className="d-flex align-items-center gap-2">
              <button className="btn btn-outline-secondary me-2" onClick={() => navigate(-1)}>
                <i className="bi bi-arrow-left"></i>
              </button>
              <h2 className="h4 mb-0">Detalles del Producto</h2>
            </div>
            <button
              className="btn btn-outline-secondary d-lg-none"
              onClick={() => setSidePanelOpen(!sidePanelOpen)}
            >
              <i className={`bi bi-${sidePanelOpen ? 'chevron-left' : 'list'}`}></i>
            </button>
          </div>

          <div className="flex-grow-1 overflow-auto p-4" style={{ backgroundColor: '#F9FAFB' }}>
            <div className="container-fluid">
              <div className="row g-4">
                <div className="col-lg-5">{renderProductoSection()}</div>
                <div className="col-lg-7">
                  <div className="card shadow-sm border-0 h-100">
                    <div className="card-body d-flex flex-column">
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <h4 className="mb-0">Disponibilidad en tiendas</h4>
                        <span className="badge bg-primary">
                          {tiendas.length} tienda{tiendas.length === 1 ? '' : 's'}
                        </span>
                      </div>
                      {renderTiendasSection()}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default ProductoDetalles;

