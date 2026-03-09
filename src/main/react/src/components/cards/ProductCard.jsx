// componente de tarjeta de producto - actualizado para API de OpenFoodFacts + favoritos
import { useEffect, useState } from 'react';
import { useCliente } from '../../context/ClienteContext';
import { clienteService } from '../../services/api/clienteService';

export default function ProductCard({ product, onSelect }) {
  const { addToCarrito } = useCliente();
  const [isFavorito, setIsFavorito] = useState(false);
  const [loadingFavorito, setLoadingFavorito] = useState(false);

  const productoId =
    product.productoId ||
    product.id ||
    null;

  const handleAddToCart = (e) => {
    e.stopPropagation();
    addToCarrito(product);
  };

  const handleCardClick = () => {
    if (onSelect) {
      onSelect(product);
    }
  };

  const handleToggleFavorito = async (e) => {
    e.stopPropagation();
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
      console.error('Error toggling favorito:', err);
    } finally {
      setLoadingFavorito(false);
    }
  };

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
        // silenciar errores (por ejemplo, usuario no autenticado como cliente)
        console.debug('No se pudo comprobar estado favorito', err);
      }
    };
    fetchEstadoFavorito();
    return () => {
      isMounted = false;
    };
  }, [productoId]);

  // obtiene título del producto (OpenFoodFacts usa 'product_name' o 'titulo')
  const productTitle = product.product_name || product.titulo || product.title || 'Sin título';
  // obtiene imagen del producto (OpenFoodFacts usa 'image_url', 'image_small_url', o 'urlImagen')
  const productImage = product.image_url || product.image_small_url || product.urlImagen || product.url_imagen || product.image;
  // obtiene precio del producto (OpenFoodFacts no proporciona precio, así que usa 'precio' o valor por defecto)
  const productPrice = product.precio || product.price || 0;
  // obtiene categoría del producto (OpenFoodFacts usa 'categories' o 'categoria')
  const productCategory = product.categoria || product.category || (product.categories ? (Array.isArray(product.categories) ? product.categories[0] : product.categories.split(',')[0]) : null);
  // obtiene descripción del producto
  const productDescription = product.ingredients_text || product.descripcion || product.description;
  // obtiene marca
  const productBrand = product.brands || product.marca;
  // obtiene Nutri-Score
  //const nutriScore = product.nutriscore_grade || product.nutriScore;
  // obtiene Eco-Score
  //const ecoscore = product.ecoscore_grade || product.ecoscore;

  return (
    <div 
      className="card h-100 shadow-sm"
      style={{
        borderRadius: '12px',
        transition: 'transform 0.2s, box-shadow 0.2s',
        cursor: 'pointer',
        border: '1px solid #E5E7EB'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-4px)';
        e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.1)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.1)';
      }}
      onClick={handleCardClick}
    >
      {/* Product Image */}
      <div 
        className="position-relative"
        style={{
          height: '200px',
          overflow: 'hidden',
          backgroundColor: '#F9FAFB',
          borderRadius: '12px 12px 0 0'
        }}
      >
        {productImage ? (
          <img
            src={productImage}
            alt={productTitle}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover'
            }}
          />
        ) : (
          <div className="d-flex align-items-center justify-content-center h-100 text-muted">
            <i className="bi bi-image fs-1"></i>
          </div>
        )}
        {/* Wishlist Star (Favoritos) */}
        {productoId && (
          <button
            className="btn btn-light btn-sm position-absolute top-0 end-0 m-2 rounded-circle"
            style={{
              width: '36px',
              height: '36px',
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
              style={{ color: isFavorito ? '#facc15' : '#6b7280', fontSize: '1.1rem' }}
            ></i>
          </button>
        )}
      </div>

      {/* Product Info */}
      <div className="card-body d-flex flex-column">
        <h6 
          className="card-title mb-2 fw-semibold"
          style={{
            fontSize: '0.95rem',
            lineHeight: '1.4',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden'
          }}
        >
          {productTitle}
        </h6>
        
        {/* Price */}
        {productPrice !== undefined && (
          <p className="fw-bold text-primary mb-2" style={{ fontSize: '1.1rem' }}>
            €{typeof productPrice === 'number' ? productPrice.toFixed(2) : productPrice}
          </p>
        )}

        {/* Brand */}
        {productBrand && (
          <p className="text-muted mb-1" style={{ fontSize: '0.85rem' }}>
            <i className="bi bi-shop me-1"></i>
            {Array.isArray(productBrand) ? productBrand.join(', ') : productBrand}
          </p>
        )}

        {/* Category */}
        {productCategory && (
          <p className="text-muted mb-2" style={{ fontSize: '0.85rem' }}>
            <i className="bi bi-tag me-1"></i>
            {productCategory}
          </p>
        )}

        {/* Nutri-Score and Eco-Score */}
        {/*{(nutriScore || ecoscore) && (
          <div className="d-flex align-items-center gap-2 mb-3">
            {nutriScore && (
              <div className="d-flex align-items-center">
                <span className="badge bg-info me-1">Nutri-Score: {nutriScore.toUpperCase()}</span>
              </div>
            )}
            {ecoscore && (
              <div className="d-flex align-items-center">
                <span className="badge bg-success">Eco-Score: {ecoscore.toUpperCase()}</span>
              </div>
            )}
          </div>
        )*/}

        {/* Add to Cart Button */}
        <button
          className="btn btn-primary btn-sm mt-auto"
          onClick={handleAddToCart}
          style={{ borderRadius: '8px' }}
        >
          <i className="bi bi-cart-plus me-2"></i>
          Añadir al Carrito
        </button>
      </div>
    </div>
  );
}
