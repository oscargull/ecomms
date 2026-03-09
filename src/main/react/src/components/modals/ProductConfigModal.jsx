import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import PropTypes from 'prop-types';

/**
 * Modal para configurar un producto para la venta
 */
export default function ProductConfigModal({ product, onClose, onSave, onViewInventory, onVisibilityChange }) {
  const [formState, setFormState] = useState({
    price: '',
    description: '',
    tags: '',
    featured: false,
    specialOffer: false,
    discountPercent: '',
    discountAmount: '',
    limitPerOrder: '',
    visible: true
  });

  useEffect(() => {
    if (product) {
      setFormState({
        price: product.salePrice?.toFixed(2) ?? '',
        description: product.descripcion ?? '',
        tags: product.tags?.join(', ') ?? '',
        featured: product.featured ?? false,
        specialOffer: Boolean(product.specialOffer),
        discountPercent: product.specialOffer?.percent ?? '',
        discountAmount: product.specialOffer?.amount ?? '',
        limitPerOrder: product.limitPerOrder ?? '',
        visible: product.visible
      });
    }
  }, [product]);

  useEffect(() => {
    if (!product) {
      document.body.style.overflow = '';
      return undefined;
    }
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [product]);

  if (!product) {
    return null;
  }

  const cost = product.costo ?? 0;
  const price = parseFloat(formState.price) || 0;
  const margin = cost === 0 ? '∞' : (((price - cost) / cost) * 100).toFixed(1);

  const handleChange = (field, value) => {
    setFormState(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = () => {
    const updated = {
      ...product,
      salePrice: parseFloat(formState.price) || product.salePrice,
      descripcion: formState.description,
      tags: formState.tags
        .split(',')
        .map(tag => tag.trim())
        .filter(Boolean),
      featured: formState.featured,
      specialOffer: formState.specialOffer
        ? {
            percent: formState.discountPercent ? parseFloat(formState.discountPercent) : undefined,
            amount: formState.discountAmount ? parseFloat(formState.discountAmount) : undefined
          }
        : null,
      limitPerOrder: formState.limitPerOrder ? parseInt(formState.limitPerOrder, 10) : null,
      visible: formState.visible
    };
    onSave(updated);
  };

  return createPortal(
    <div className="modal fade show" style={{ display: 'block', backgroundColor: 'rgba(15,23,42,0.65)' }}>
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content border-0 rounded-4 shadow-lg">
          <div className="modal-header border-0">
            <div>
              <h5 className="modal-title">Configurar Producto para Venta</h5>
              <p className="text-muted mb-0">{product.nombre}</p>
            </div>
            <button className="btn btn-link text-decoration-none" onClick={onClose}>
              <i className="bi bi-x-lg"></i>
            </button>
          </div>
          <div className="modal-body">
            <div className="d-flex gap-3 mb-4">
              <img
                src={product.imagen}
                alt={product.nombre}
                className="rounded-4"
                style={{ width: '120px', height: '120px', objectFit: 'cover' }}
              />
              <div>
                <button className="btn btn-outline-secondary btn-sm mb-2">Cambiar Imagen</button>
                <div className="text-muted small">SKU: {product.sku}</div>
              </div>
            </div>

            <section className="mb-4">
              <h6 className="text-uppercase text-muted small mb-2">Información Básica</h6>
              <ul className="list-unstyled mb-0">
                <li>✓ Nombre: {product.nombre}</li>
                <li>✓ Categoría: {product.categoria}</li>
                <li>✓ Marca: {product.marca}</li>
                <li>✓ Stock actual: {product.stock} unidades</li>
              </ul>
            </section>

            <section className="mb-4">
              <h6 className="text-uppercase text-muted small mb-2">Configuración de Venta</h6>
              <div className="mb-3">
                <label className="form-label">Precio de Venta *</label>
                <div className="input-group">
                  <span className="input-group-text">€</span>
                  <input
                    type="number"
                    className="form-control"
                    value={formState.price}
                    onChange={e => handleChange('price', e.target.value)}
                  />
                </div>
                <small className="text-muted">
                  Precio coste: €{cost.toFixed(2)} | Margen: {margin}%
                </small>
              </div>
              <div className="mb-3">
                <label className="form-label">Descripción para Clientes</label>
                <textarea
                  className="form-control"
                  rows="3"
                  value={formState.description}
                  onChange={e => handleChange('description', e.target.value)}
                ></textarea>
              </div>
              <div className="mb-3">
                <label className="form-label">Etiquetas (separadas por comas)</label>
                <input
                  type="text"
                  className="form-control"
                  value={formState.tags}
                  onChange={e => handleChange('tags', e.target.value)}
                />
              </div>
            </section>

            <section className="mb-4">
              <h6 className="text-uppercase text-muted small mb-2">Opciones Avanzadas</h6>
              <div className="form-check mb-2">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="featuredProduct"
                  checked={formState.featured}
                  onChange={e => handleChange('featured', e.target.checked)}
                />
                <label className="form-check-label" htmlFor="featuredProduct">
                  Producto destacado (aparece primero)
                </label>
              </div>
              <div className="form-check mb-3">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="specialOffer"
                  checked={formState.specialOffer}
                  onChange={e => handleChange('specialOffer', e.target.checked)}
                />
                <label className="form-check-label" htmlFor="specialOffer">
                  Oferta especial
                </label>
              </div>
              {formState.specialOffer && (
                <div className="row g-2 mb-3">
                  <div className="col-md-6">
                    <div className="input-group">
                      <span className="input-group-text">%</span>
                      <input
                        type="number"
                        className="form-control"
                        placeholder="Descuento porcentaje"
                        value={formState.discountPercent}
                        onChange={e => handleChange('discountPercent', e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="input-group">
                      <span className="input-group-text">€</span>
                      <input
                        type="number"
                        className="form-control"
                        placeholder="Descuento monto"
                        value={formState.discountAmount}
                        onChange={e => handleChange('discountAmount', e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              )}
              <div className="mb-3">
                <label className="form-label">Límite por pedido</label>
                <input
                  type="number"
                  className="form-control"
                  value={formState.limitPerOrder}
                  onChange={e => handleChange('limitPerOrder', e.target.value)}
                />
              </div>
            </section>

            <section>
              <h6 className="text-uppercase text-muted small mb-2">Estado en Tienda</h6>
              <div className="form-check">
                <input
                  className="form-check-input"
                  type="radio"
                  name="visibility"
                  id="visibleProduct"
                  checked={formState.visible}
                  onChange={() => {
                    handleChange('visible', true);
                    onVisibilityChange(product.id, true);
                  }}
                />
                <label className="form-check-label" htmlFor="visibleProduct">
                  Visible para clientes
                </label>
              </div>
              <div className="form-check">
                <input
                  className="form-check-input"
                  type="radio"
                  name="visibility"
                  id="hiddenProduct"
                  checked={!formState.visible}
                  onChange={() => {
                    handleChange('visible', false);
                    onVisibilityChange(product.id, false);
                  }}
                />
                <label className="form-check-label" htmlFor="hiddenProduct">
                  Oculto (solo visible para ti)
                </label>
              </div>
            </section>
          </div>
          <div className="modal-footer border-0">
            <button className="btn btn-light" onClick={onClose}>
              Cancelar
            </button>
            <button className="btn btn-outline-secondary" onClick={onViewInventory}>
              Ver en Inventario
            </button>
            <button className="btn btn-primary" onClick={handleSave}>
              Guardar Cambios
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

ProductConfigModal.propTypes = {
  product: PropTypes.object,
  onClose: PropTypes.func.isRequired,
  onSave: PropTypes.func.isRequired,
  onViewInventory: PropTypes.func.isRequired,
  onVisibilityChange: PropTypes.func.isRequired
};

