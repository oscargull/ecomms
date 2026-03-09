// Modal para mostrar detalles de tienda con su catálogo de productos
import { useState, useEffect } from 'react';
import { negocioService } from '../../services/api/negocioService';
import ProductCard from '../cards/ProductCard';
import { getNegocioIconPath } from '../../utils/helpers';
import LoadingSpinner from '../ui/LoadingSpinner';

export default function TiendaDetailsModal({ negocio, onClose }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const negocioId = negocio?.negocio_id ?? negocio?.negocioId;
  const nombre = negocio?.nombre || 'Tienda';
  const tipo = negocio?.tipo;
  const direccion = negocio?.localizacion?.direccionCompleta || negocio?.direccion || 'Dirección no disponible';
  const telefono = negocio?.telefono || null;
  const sitioWeb = negocio?.sitioWeb || negocio?.sitio_web || null;
  const rating = negocio?.rating || null;
  const totalRatings = negocio?.totalRatings || negocio?.total_ratings || null;

  useEffect(() => {
    if (negocioId) {
      fetchProducts();
    }
  }, [negocioId]);

  const fetchProducts = async () => {
    if (!negocioId) return;
    
    try {
      setLoading(true);
      setError(null);
      const response = await negocioService.getInventoryByNegocioAndEnVentaTrue(negocioId);
      const productosData = response?.data || response || [];
      
      // Mapear productos al formato esperado por ProductCard
      const mappedProducts = productosData.map(producto => {
        // Si viene del inventario, puede tener precioVenta
        const precio = producto.precioVenta || producto.precio || producto.price || 0;
        return {
          productoId: producto.productoId || producto.producto_id,
          titulo: producto.titulo || producto.nombre || producto.product_name,
          descripcion: producto.descripcion || producto.description,
          categoria: producto.categoria || producto.category,
          precio: precio,
          urlImagen: producto.urlImagen || producto.url_imagen || producto.image_url || producto.image_small_url,
          marca: producto.marca || producto.brand || producto.brands,
          codigo: producto.codigo || producto.code || producto.barcode,
          stock: producto.stock || producto.cantidad,
        };
      });
      
      setProducts(mappedProducts);
    } catch (err) {
      console.error('Error fetching products:', err);
      setError('No se pudo cargar el catálogo de productos');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  // Filtrar productos por búsqueda y categoría
  const filteredProducts = products.filter(product => {
    const matchesSearch = !searchTerm || 
      (product.titulo || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (product.descripcion || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategory === 'all' || 
      (product.categoria || '').toLowerCase() === selectedCategory.toLowerCase();
    
    return matchesSearch && matchesCategory;
  });

  // Obtener categorías únicas
  const categories = ['all', ...new Set(products.map(p => p.categoria).filter(Boolean))];

  const iconPath = getNegocioIconPath(tipo);

  return (
    <div 
      className="modal fade show d-block" 
      style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
      onClick={onClose}
    >
      <div 
        className="modal-dialog modal-xl modal-dialog-scrollable"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-content" style={{ maxHeight: '90vh' }}>
          <div className="modal-header">
            <div className="d-flex align-items-center gap-3">
              {iconPath && (
                <img 
                  src={iconPath} 
                  alt={tipo || 'Tienda'}
                  style={{ width: '48px', height: '48px', objectFit: 'contain' }}
                />
              )}
              <div>
                <h5 className="modal-title mb-0">{nombre}</h5>
                {tipo && (
                  <small className="text-muted">{tipo.replace(/_/g, ' ')}</small>
                )}
              </div>
            </div>
            <button 
              type="button" 
              className="btn-close" 
              onClick={onClose}
              aria-label="Cerrar"
            ></button>
          </div>

          <div className="modal-body">
            {/* Información de la tienda */}
            <div className="card mb-4" style={{ backgroundColor: '#f8f9fa' }}>
              <div className="card-body">
                <div className="row">
                  <div className="col-md-6">
                    <p className="mb-2">
                      <i className="bi bi-geo-alt me-2"></i>
                      <strong>Dirección:</strong> {direccion}
                    </p>
                    {telefono && (
                      <p className="mb-2">
                        <i className="bi bi-telephone me-2"></i>
                        <strong>Teléfono:</strong> {telefono}
                      </p>
                    )}
                    {sitioWeb && (
                      <p className="mb-2">
                        <i className="bi bi-globe me-2"></i>
                        <strong>Sitio web:</strong>{' '}
                        <a href={sitioWeb} target="_blank" rel="noopener noreferrer">
                          {sitioWeb}
                        </a>
                      </p>
                    )}
                  </div>
                  <div className="col-md-6">
                    {rating !== null && (
                      <p className="mb-2">
                        <i className="bi bi-star-fill text-warning me-2"></i>
                        <strong>Valoración:</strong> {rating.toFixed(1)}
                        {totalRatings && (
                          <span className="text-muted ms-2">
                            ({totalRatings} {totalRatings === 1 ? 'valoración' : 'valoraciones'})
                          </span>
                        )}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Búsqueda y filtros */}
            <div className="mb-4">
              <div className="row g-3">
                <div className="col-md-8">
                  <div className="input-group">
                    <span className="input-group-text bg-white border-end-0">
                      <i className="bi bi-search"></i>
                    </span>
                    <input
                      type="text"
                      className="form-control border-start-0"
                      placeholder="Buscar productos..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      style={{ borderRadius: '0 8px 8px 0' }}
                    />
                  </div>
                </div>
                <div className="col-md-4">
                  <select
                    className="form-select"
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    style={{ borderRadius: '8px' }}
                  >
                    {categories.map(cat => (
                      <option key={cat} value={cat}>
                        {cat === 'all' ? 'Todas las categorías' : cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Lista de productos */}
            {loading ? (
              <LoadingSpinner />
            ) : error ? (
              <div className="alert alert-warning text-center">
                <i className="bi bi-exclamation-triangle me-2"></i>
                {error}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="text-center py-5">
                <i className="bi bi-inbox fs-1 text-muted d-block mb-3"></i>
                <p className="text-muted">
                  {searchTerm 
                    ? `No se encontraron productos para "${searchTerm}"`
                    : 'Esta tienda no tiene productos disponibles en este momento'}
                </p>
              </div>
            ) : (
              <div className="row g-4">
                {filteredProducts.map((product) => (
                  <div key={product.codigo || product.productoId || product.code} className="col-6 col-md-4 col-lg-3">
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="modal-footer">
            <button 
              type="button" 
              className="btn btn-secondary" 
              onClick={onClose}
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

