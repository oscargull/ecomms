import { useState, useEffect } from 'react';
import { proveedorService } from '../../services/api/proveedorService';
import { productService } from '../../services/api/productService';
import LoadingSpinner from '../ui/LoadingSpinner';

export default function ProveedorCatalogModal({ proveedor, onClose, onAddToOrder }) {
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    if (proveedor?.supplier_id || proveedor?.supplierId) {
      loadCatalog();
    }
  }, [proveedor]);

  const loadCatalog = async () => {
    try {
      setLoading(true);
      const proveedorId = proveedor.supplier_id || proveedor.supplierId;
      const response = await proveedorService.getCatalog(proveedorId, 50);
      if (response?.products) {
        setProductos(response.products);
      }
    } catch (error) {
      console.error('Error loading catalog:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredProductos = productos.filter(p => {
    const matchesSearch = !searchTerm || 
      (p.title || p.product_name || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || 
      (p.category || '').toLowerCase() === selectedCategory.toLowerCase();
    return matchesSearch && matchesCategory;
  });

  const formatPrice = (price) => {
    if (!price) return '—';
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR'
    }).format(Number(price));
  };

  return (
    <div>
      <h4 className="mb-3">Catálogo de {proveedor?.name || 'Proveedor'}</h4>
      
      <div className="mb-3">
        <input
          type="text"
          className="form-control mb-2"
          placeholder="Buscar productos..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <select
          className="form-select"
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          <option value="all">Todas las categorías</option>
          {[...new Set(productos.map(p => p.category).filter(Boolean))].map(cat => (
            <option key={cat} value={cat.toLowerCase()}>{cat}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : filteredProductos.length === 0 ? (
        <p className="text-muted text-center py-4">No hay productos disponibles</p>
      ) : (
        <div style={{ maxHeight: '60vh', overflowY: 'auto' }}>
          {filteredProductos.map((producto) => (
            <div
              key={producto.code || producto.product_id}
              className="card mb-2"
            >
              <div className="card-body p-3">
                <div className="d-flex align-items-start">
                  {producto.imageUrl || producto.image_url || producto.image_small_url ? (
                    <img
                      src={producto.imageUrl || producto.image_url || producto.image_small_url}
                      alt={producto.title || producto.product_name}
                      style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '8px', marginRight: '12px' }}
                    />
                  ) : (
                    <div style={{ width: '60px', height: '60px', backgroundColor: '#f0f0f0', borderRadius: '8px', marginRight: '12px' }} />
                  )}
                  <div className="flex-grow-1">
                    <h6 className="mb-1">{producto.title || producto.product_name || 'Sin nombre'}</h6>
                    <small className="text-muted d-block mb-2">
                      {producto.category || 'Sin categoría'}
                    </small>
                    <div className="d-flex justify-content-between align-items-center">
                      <span className="fw-bold">{formatPrice(producto.price)}</span>
                      {onAddToOrder && (
                        <button
                          className="btn btn-sm btn-primary"
                          onClick={() => onAddToOrder(producto)}
                        >
                          <i className="bi bi-plus-circle me-1"></i>
                          Añadir
                        </button>
                      )}
                    </div>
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

