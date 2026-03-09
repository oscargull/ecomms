import React, { useState, useEffect } from 'react';
import './ProductSearch.css';
import { productService } from '../../../services/api/productService';
import { useCliente } from '../../../context/ClienteContext';

const ProductSearch = ({ onProductSelect, selectedProducts = [] }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [savingCodes, setSavingCodes] = useState(new Set());
  const [savedCodes, setSavedCodes] = useState(new Set());
  const { addToCarrito } = useCliente();

  useEffect(() => {
    if (searchTerm.length < 2) {
      setProducts([]);
      return;
    }

    const delayDebounceFn = setTimeout(() => {
      searchProducts(searchTerm);
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  const searchProducts = async (query) => {
    setLoading(true);
    setError(null);
    try {
      // busca en API de OpenFoodFacts vía backend
      const allProducts = await productService.fetchAllProducts(query);
      const filtered = allProducts.filter(product => {
        const title = (product.product_name || product.titulo || product.title || '').toLowerCase();
        const description = (product.ingredients_text || product.descripcion || product.description || '').toLowerCase();
        const category = (product.categoria || product.category || '').toLowerCase();
        const brand = (product.brands || product.marca || '').toLowerCase();
        const searchLower = query.toLowerCase();
        return title.includes(searchLower) || 
               description.includes(searchLower) || 
               category.includes(searchLower) ||
               brand.includes(searchLower);
      });
      setProducts(filtered.slice(0, 20)); // Limit to 20 results
    } catch (err) {
      setError('Error searching products');
      console.error('Product search error:', err);
    } finally {
      setLoading(false);
    }
  };

  const isProductSelected = (product) => {
    const productId = product.code || product.codigo || product.id || product.productoId;
    return selectedProducts.some(p => {
      const pId = p.code || p.codigo || p.id || p.productoId;
      return pId === productId;
    });
  };

  const handleProductSelect = (product) => {
    onProductSelect(product);
  };

  const mapToDTO = (p) => ({
    codigo: p.code || p.codigo || `OFF-${Date.now()}`,
    titulo: p.product_name || p.titulo || p.title,
    precio: p.precio || p.price || 0,
    descripcion: p.ingredients_text || p.descripcion || p.description,
    categoria: p.categoria || p.category || (p.categories ? (Array.isArray(p.categories) ? p.categories[0] : p.categories.split(',')[0]) : null),
    urlImagen: p.image_url || p.image_small_url || p.urlImagen || p.url_imagen || p.image,
    marca: p.brands || p.marca,
    //cantidad: p.quantity || p.cantidad,
    //nutriScore: p.nutriscore_grade || p.nutriScore,
    //ecoscore: p.ecoscore_grade || p.ecoscore
  });

  const saveProduct = async (product) => {
    const productId = product.code || product.codigo || product.id;
    if (!productId || savingCodes.has(productId) || savedCodes.has(productId)) return;
    const nextSaving = new Set(savingCodes);
    nextSaving.add(productId);
    setSavingCodes(nextSaving);
    try {
      await productService.create(mapToDTO(product));
      const nextSaved = new Set(savedCodes);
      nextSaved.add(productId);
      setSavedCodes(nextSaved);
    } catch (e) {
      console.error('Save product error:', e);
      alert('No se pudo guardar el producto.');
    } finally {
      const afterSaving = new Set(savingCodes);
      afterSaving.delete(productId);
      setSavingCodes(afterSaving);
    }
  };

  const addToCart = (product) => {
    addToCarrito(product);
    alert('Añadido al carrito');
  };

  return (
    <div className="product-search">
      <div className="search-input">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          autoFocus
          placeholder="Buscar productos (mínimo 2 caracteres)..."
        />
      </div>

      {loading && (<div className="loading">Buscando productos...</div>)}
      {error && (<div className="error">{error}</div>)}

      {products.length > 0 && (
        <div>
          <h3 className="results-title">Resultados ({products.length})</h3>
          <div className="results">
            {products.map((product) => {
              const selected = isProductSelected(product);
              const productId = product.code || product.codigo || product.id;
              const productTitle = product.product_name || product.titulo || product.title;
              const productImage = product.image_url || product.image_small_url || product.urlImagen || product.image;
              const productPrice = product.precio || product.price;
              const productCategory = product.categoria || product.category;
              const productBrand = product.brands || product.marca;
              return (
                <div
                  key={productId}
                  onClick={() => !selected && handleProductSelect(product)}
                  className={`result-item ${selected ? 'selected' : ''}`}
                >
                  <div className="product-card">
                    {productImage && (
                      <img
                        src={productImage}
                        alt={productTitle}
                        className="product-image"
                      />
                    )}
                    <div className="product-info">
                      <h4 className={`product-title ${selected ? 'selected' : ''}`}>
                        {productTitle}
                        {selected && (
                          <span className="selected-check">
                            ✓ Seleccionado
                          </span>
                        )}
                      </h4>
                      {productBrand && (
                        <p className="brand">
                          <strong>Marca:</strong> {Array.isArray(productBrand) ? productBrand.join(', ') : productBrand}
                        </p>
                      )}
                      {productPrice !== undefined && (
                        <p className="price">
                          <strong>Precio:</strong> €{typeof productPrice === 'number' ? productPrice.toFixed(2) : productPrice}
                        </p>
                      )}
                      {productCategory && (
                        <p className="category">
                          <strong>Categoría:</strong> {productCategory}
                        </p>
                      )}
                      {/*{(product.nutriscore_grade || product.nutriScore) && (
                        <div className="nutri-score">
                          <strong>Nutri-Score:</strong> {product.nutriscore_grade || product.nutriScore}
                        </div>
                      )}*/
                    </div>
                    <div className="result-actions" onClick={(e) => e.stopPropagation()}>
                      <button
                        className="save-btn"
                        disabled={savingCodes.has(productId) || savedCodes.has(productId)}
                        onClick={() => saveProduct(product)}
                      >
                        {savedCodes.has(productId)
                          ? 'Guardado'
                          : savingCodes.has(productId)
                            ? 'Guardando...'
                            : 'Guardar en DB'}
                      </button>
                      <button
                        className="save-btn"
                        style={{ marginLeft: 8 }}
                        onClick={() => addToCart(product)}
                      >
                        Añadir a carrito
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {searchTerm.length >= 2 && !loading && products.length === 0 && (
        <div className="no-results">No se encontraron productos para "{searchTerm}"</div>
      )}
    </div>
  );
};

export default ProductSearch;
