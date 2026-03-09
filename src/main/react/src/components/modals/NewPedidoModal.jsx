import { useState, useEffect } from 'react';
import { proveedorService } from '../../services/api/proveedorService';
import { pedidoService } from '../../services/api/pedidoService';
import { productService } from '../../services/api/productService';
import LoadingSpinner from '../ui/LoadingSpinner';

export default function NewPedidoModal({ business, proveedor, onClose, onSuccess }) {
  const [step, setStep] = useState(1);
  const [proveedores, setProveedores] = useState([]);
  const [selectedProveedor, setSelectedProveedor] = useState(proveedor);
  const [productos, setProductos] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    loadProveedores();
    // si se proporciona prop proveedor, comenzar en paso 2 y cargar catálogo
    if (proveedor) {
      setStep(2);
      setSelectedProveedor(proveedor);
    }
  }, []);

  useEffect(() => {
    // limpia productos al salir del paso 2
    if (step !== 2) {
      setProductos([]);
    }
  }, [step]);

  const loadProveedores = async () => {
    try {
      const data = await proveedorService.getAll();
      setProveedores(data || []);
    } catch (error) {
      console.error('Error loading proveedores:', error);
    }
  };

  const handleSearch = async () => {
    if (!selectedProveedor) return;
    
    const query = searchTerm.trim();
    
    try {
      setLoading(true);
      let fetchedProducts;
      
      if (query) {
        // Buscar con término de búsqueda
        fetchedProducts = await productService.fetchAllProducts(query);
      } else {
        // Si no hay término, cargar productos aleatorios
        fetchedProducts = await productService.fetchRandomProducts();
      }
      
      const products = Array.isArray(fetchedProducts) ? fetchedProducts : (fetchedProducts?.productos || fetchedProducts?.data || []);
      setProductos(products || []);
    } catch (error) {
      console.error('Error searching products:', error);
      setProductos([]);
    } finally {
      setLoading(false);
    }
  };

  // filtra productos por categoría (filtrado del lado del cliente)
  const filteredProductos = productos.filter(p => {
    const matchesCategory = selectedCategory === 'all' || 
      (p.categoria || p.category || '').toLowerCase() === selectedCategory.toLowerCase();
    return matchesCategory;
  });

  const handleAddItem = (producto) => {
    // primero, guarda producto en base de datos si es necesario
    const existingItem = selectedItems.find(item => 
      (item.codigo || item.code) === (producto.codigo || producto.code)
    );
    
    if (existingItem) {
      setSelectedItems(items => 
        items.map(item => 
          item.codigo === producto.codigo 
            ? { ...item, cantidad: item.cantidad + 1 }
            : item
        )
      );
    } else {
      setSelectedItems(items => [...items, {
        ...producto,
        cantidad: 1,
        precioUnitario: producto.precio || producto.price || 0
      }]);
    }
  };

  const handleRemoveItem = (codigo) => {
    setSelectedItems(items => items.filter(item => (item.codigo || item.code) !== codigo));
  };

  const handleUpdateQuantity = (codigo, cantidad) => {
    if (cantidad <= 0) {
      handleRemoveItem(codigo);
      return;
    }
    setSelectedItems(items =>
      items.map(item =>
        (item.codigo || item.code) === codigo
          ? { ...item, cantidad: parseInt(cantidad) }
          : item
      )
    );
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      
      // primero, guarda todos los productos en base de datos
      const savedProducts = [];
      for (const item of selectedItems) {
        try {
          const codigo = item.codigo || item.code;
          if (!codigo) {
            console.error('Product code missing for item:', item);
            continue;
          }

          // verifica si el producto existe por codigo
          let producto;
          try {
            producto = await productService.getById(codigo);
            // producto existe, usa su ID
          } catch (error) {
            // producto no existe, créalo
            const productData = {
              titulo: item.titulo || item.product_name || 'Producto sin nombre',
              precio: item.precio || item.price || 0,
              descripcion: item.descripcion || item.ingredients_text || '',
              categoria: item.categoria || item.category || '',
              urlImagen: item.urlImagen || item.image_url || item.image_small_url || '',
              codigo: codigo,
              marca: item.marca || item.brands || '',
              //cantidad: item.cantidad || '',
              //nutriScore: item.nutriScore || item.nutriscore_grade || '',
              //ecoscore: item.ecoscore || item.ecoscore_grade || ''
            };
            
            const createResponse = await productService.create(productData);
            producto = createResponse?.producto || createResponse;
          }
          
          const productoId = producto?.productoId || producto?.producto_id;
          if (!productoId) {
            console.error('Could not get productoId for:', item);
            continue;
          }
          
          savedProducts.push({
            productoId: productoId,
            cantidad: item.cantidad,
            precioUnitario: item.precioUnitario || item.precio || item.price || 0
          });
        } catch (error) {
          console.error('Error saving product:', error);
          alert(`Error al guardar producto: ${error.message || 'Error desconocido'}`);
        }
      }

      if (savedProducts.length === 0) {
        alert('No se pudieron guardar los productos. Por favor, intenta de nuevo.');
        return;
      }

      // crea pedido con items
      const negocioId = business?.negocioId || business?.negocio_id || business?.id;
      const proveedorId = selectedProveedor?.proveedorId || selectedProveedor?.proveedor_id;
      
      if (!proveedorId) {
        alert('Error: No se ha seleccionado un proveedor');
        return;
      }
      
      const pedidoDto = {
        negocioId,
        proveedorId,
        estado: 'PLANIFICADO',
        descripcion: `Pedido a ${selectedProveedor?.nombre || 'Proveedor'}`
      };

      await pedidoService.createWithItems(pedidoDto, savedProducts);
      
      onSuccess?.();
      onClose();
    } catch (error) {
      console.error('Error creating pedido:', error);
      alert('Error al crear el pedido: ' + (error.message || 'Error desconocido'));
    } finally {
      setLoading(false);
    }
  };

  const total = selectedItems.reduce((sum, item) => 
    sum + (item.cantidad * (item.precioUnitario || item.precio || item.price || 0)), 0
  );

  // el filtrado ahora es manejado por el useEffect con debouncing
  // filteredProductos is now just productos state

  const formatPrice = (price) => {
    if (!price) return '—';
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR'
    }).format(Number(price));
  };

  return (
    <div>
      <h4 className="mb-4">Nuevo Pedido a Proveedor</h4>

      {/* Step Indicator */}
      <div className="mb-4">
        <div className="d-flex justify-content-between align-items-center">
          <div className={`step-indicator ${step >= 1 ? 'active' : ''}`}>
            <span className="badge bg-primary">1</span>
            <small>Seleccionar Proveedor</small>
          </div>
          <div className="flex-grow-1 border-top mx-2"></div>
          <div className={`step-indicator ${step >= 2 ? 'active' : ''}`}>
            <span className="badge bg-primary">2</span>
            <small>Añadir Productos</small>
          </div>
          <div className="flex-grow-1 border-top mx-2"></div>
          <div className={`step-indicator ${step >= 3 ? 'active' : ''}`}>
            <span className="badge bg-primary">3</span>
            <small>Revisar y Confirmar</small>
          </div>
        </div>
      </div>

      {/* Step 1: Select Supplier */}
      {step === 1 && (
        <div>
          <h5 className="mb-3">Seleccionar Proveedor</h5>
          <input
            type="text"
            className="form-control mb-3"
            placeholder="Buscar proveedor..."
          />
          <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
            {proveedores.map(prov => (
              <div
                key={prov.proveedorId || prov.proveedor_id}
                className={`card mb-2 cursor-pointer ${selectedProveedor?.proveedorId === prov.proveedorId || selectedProveedor?.proveedor_id === prov.proveedor_id ? 'border-primary' : ''}`}
                onClick={() => setSelectedProveedor(prov)}
                style={{ cursor: 'pointer' }}
              >
                <div className="card-body">
                  <h6>🏢 {prov.nombre}</h6>
                  <small className="text-muted">
                    {prov.ciudad} · {prov.tipo}
                  </small>
                </div>
              </div>
            ))}
          </div>
          <div className="d-flex justify-content-end mt-3">
            <button className="btn btn-secondary" onClick={onClose}>Cancelar</button>
            <button
              className="btn btn-primary ms-2"
              onClick={() => selectedProveedor && setStep(2)}
              disabled={!selectedProveedor}
            >
              Siguiente →
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Add Products */}
      {step === 2 && (
        <div>
          <h5 className="mb-3">
            Añadir Productos al Pedido
            {selectedProveedor && (
              <span className="text-muted ms-2">· {selectedProveedor.nombre}</span>
            )}
          </h5>
          
          <div className="row mb-3">
            <div className="col-md-8">
              <div className="input-group">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Buscar productos..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleSearch();
                    }
                  }}
                />
                <button
                  className="btn btn-primary"
                  type="button"
                  onClick={handleSearch}
                  disabled={loading}
                >
                  {loading ? 'Buscando...' : 'Buscar'}
                </button>
              </div>
            </div>
            <div className="col-md-4">
              <select
                className="form-select"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="all">Todas las categorías</option>
                {[...new Set(productos.map(p => p.categoria || p.category).filter(Boolean))].map(cat => (
                  <option key={cat} value={cat.toLowerCase()}>{cat}</option>
                ))}
              </select>
            </div>
          </div>
          
          {loading ? (
            <div className="text-center py-5">
              <LoadingSpinner />
              <p className="text-muted mt-2">Cargando catálogo del proveedor...</p>
            </div>
          ) : filteredProductos.length === 0 ? (
            <div className="text-center py-5">
              <p className="text-muted">No hay productos disponibles</p>
            </div>
          ) : (
            <div style={{ maxHeight: '400px', overflowY: 'auto', marginBottom: '20px' }}>
              <div className="row g-3">
                {filteredProductos.map(producto => (
                  <div key={producto.codigo || producto.code} className="col-md-6 col-lg-4">
                    <div className="card h-100">
                      <div className="card-body p-3">
                        <div className="d-flex align-items-start">
                          {(producto.urlImagen || producto.image_url || producto.image_small_url) ? (
                            <img
                              src={producto.urlImagen || producto.image_url || producto.image_small_url}
                              alt={producto.titulo || producto.product_name}
                              style={{ 
                                width: '60px', 
                                height: '60px', 
                                objectFit: 'cover', 
                                borderRadius: '8px', 
                                marginRight: '12px' 
                              }}
                            />
                          ) : (
                            <div style={{ 
                              width: '60px', 
                              height: '60px', 
                              backgroundColor: '#f0f0f0', 
                              borderRadius: '8px', 
                              marginRight: '12px' 
                            }} />
                          )}
                          <div className="flex-grow-1">
                            <h6 className="mb-1" style={{ fontSize: '0.9rem' }}>
                              {producto.titulo || producto.product_name || 'Sin nombre'}
                            </h6>
                            <small className="text-muted d-block mb-2">
                              {producto.categoria || producto.category || 'Sin categoría'}
                            </small>
                            <div className="d-flex justify-content-between align-items-center">
                              <span className="fw-bold">{formatPrice(producto.precio || producto.price)}</span>
                              <button
                                className="btn btn-sm btn-primary"
                                onClick={() => handleAddItem(producto)}
                              >
                                <i className="bi bi-plus-circle me-1"></i>
                                Añadir
                              </button>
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

          {selectedItems.length > 0 && (
            <div className="border-top pt-3">
              <h6>Productos añadidos:</h6>
              {selectedItems.map(item => (
                <div key={item.codigo || item.code} className="d-flex justify-content-between align-items-center mb-2">
                  <span>{item.titulo || item.product_name} × {item.cantidad}</span>
                  <div>
                    <input
                      type="number"
                      className="form-control form-control-sm d-inline-block"
                      style={{ width: '60px' }}
                      value={item.cantidad}
                      onChange={(e) => handleUpdateQuantity(item.codigo || item.code, e.target.value)}
                      min="1"
                    />
                    <button
                      className="btn btn-sm btn-outline-danger ms-2"
                      onClick={() => handleRemoveItem(item.codigo || item.code)}
                    >
                      <i className="bi bi-trash"></i>
                    </button>
                  </div>
                </div>
              ))}
              <div className="mt-3">
                <strong>Subtotal: {new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(total)}</strong>
              </div>
            </div>
          )}

          <div className="d-flex justify-content-between mt-3">
            <button className="btn btn-secondary" onClick={() => setStep(1)}>← Atrás</button>
            <button
              className="btn btn-primary"
              onClick={() => selectedItems.length > 0 && setStep(3)}
              disabled={selectedItems.length === 0}
            >
              Siguiente →
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Review & Confirm */}
      {step === 3 && (
        <div>
          <h5 className="mb-3">Resumen del Pedido</h5>
          <div className="mb-3">
            <p><strong>Proveedor:</strong> {selectedProveedor?.nombre || 'No seleccionado'}</p>
            <p><strong>Productos:</strong> {selectedItems.length}</p>
            <p><strong>Total:</strong> {formatPrice(total)}</p>
          </div>
          
          <div className="d-flex justify-content-between mt-4">
            <button className="btn btn-secondary" onClick={() => setStep(2)}>← Atrás</button>
            <div>
              <button className="btn btn-secondary me-2" onClick={onClose}>Cancelar</button>
              <button
                className="btn btn-primary"
                onClick={handleSubmit}
                disabled={loading}
              >
                {loading ? 'Creando...' : 'Enviar Pedido'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

