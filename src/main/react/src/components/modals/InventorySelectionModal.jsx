import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import PropTypes from 'prop-types';

/**
 * Modal para seleccionar productos del inventario para añadir a la venta
 */
export default function InventorySelectionModal({
  isOpen,
  onClose,
  items,
  categoryOptions,
  filters,
  onFiltersChange,
  selections,
  onToggleItem,
  onToggleAll,
  onPriceChange,
  selectedCount,
  totalCount,
  onConfirm,
  loading,
  error
}) {
  useEffect(() => {
    if (!isOpen) {
      document.body.style.overflow = '';
      return undefined;
    }
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  const allSelected =
    totalCount > 0 &&
    totalCount === Object.values(selections).filter(selection => selection?.selected).length;

  return createPortal(
    <div className="modal fade show" style={{ display: 'block', backgroundColor: 'rgba(15,23,42,0.65)' }}>
      <div className="modal-dialog modal-xl modal-dialog-centered">
        <div className="modal-content border-0 rounded-4 shadow-lg">
          <div className="modal-header border-0">
            <div>
              <h5 className="modal-title fw-bold">Añadir Productos desde Inventario</h5>
              <p className="text-muted mb-0">Selecciona artículos existentes para ofrecerlos en tu tienda</p>
            </div>
            <button className="btn btn-link text-decoration-none" onClick={onClose}>
              <i className="bi bi-x-lg"></i>
            </button>
          </div>
          <div className="modal-body">
            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <div className="input-group">
                  <span className="input-group-text bg-white border-end-0">
                    <i className="bi bi-search text-muted"></i>
                  </span>
                  <input
                    type="text"
                    className="form-control border-start-0"
                    placeholder="Buscar en inventario..."
                    value={filters.search}
                    onChange={e => onFiltersChange(prev => ({ ...prev, search: e.target.value }))}
                  />
                </div>
              </div>
              <div className="col-md-3">
                <select
                  className="form-select"
                  value={filters.category}
                  onChange={e => onFiltersChange(prev => ({ ...prev, category: e.target.value }))}
                >
                  <option value="all">Categoría: Todas</option>
                  {categoryOptions.map(category => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-3">
                <select
                  className="form-select"
                  value={filters.stock}
                  onChange={e => onFiltersChange(prev => ({ ...prev, stock: e.target.value }))}
                >
                  <option value="all">Stock: Todos</option>
                  <option value="available">Con stock</option>
                  <option value="out">Sin stock</option>
                </select>
              </div>
            </div>

            <div className="d-flex align-items-center justify-content-between mb-3">
              <div className="form-check">
                <input
                  type="checkbox"
                  className="form-check-input"
                  id="selectAllInventory"
                  checked={allSelected}
                  onChange={e => onToggleAll(e.target.checked)}
                  disabled={loading || totalCount === 0}
                />
                <label className="form-check-label" htmlFor="selectAllInventory">
                  Seleccionar todos ({totalCount} productos disponibles)
                </label>
              </div>
              <span className="text-muted">{selectedCount} productos seleccionados</span>
            </div>

            {error && (
              <div className="alert alert-danger py-2">
                {error}
              </div>
            )}

            <div className="list-group border rounded-4 overflow-hidden">
              {loading ? (
                <div className="text-center py-5 text-muted">
                  <div className="spinner-border text-primary mb-3" role="status">
                    <span className="visually-hidden">Cargando...</span>
                  </div>
                  <div>Cargando inventario...</div>
                </div>
              ) : items.length === 0 ? (
                <div className="text-center py-5 text-muted">
                  <i className="bi bi-clipboard-data fs-1 mb-2 d-block"></i>
                  No hay productos disponibles para añadir.
                </div>
              ) : (
                items.map(item => {
                  const selection = selections[item.sku] || { selected: false, salePrice: item.suggestedSale };
                  const disabled = item.stock === 0;
                  return (
                    <label
                      key={item.sku}
                      className={`list-group-item d-flex flex-column flex-md-row gap-3 align-items-start align-items-md-center ${
                        disabled ? 'opacity-50' : ''
                      }`}
                    >
                      <div className="form-check mt-1">
                        <input
                          type="checkbox"
                          className="form-check-input"
                          disabled={disabled}
                          checked={selection.selected}
                          onChange={() => !disabled && onToggleItem(item.sku)}
                        />
                      </div>
                      <img
                        src={item.imagen}
                        alt={item.nombre}
                        className="rounded-3"
                        style={{ width: '80px', height: '80px', objectFit: 'cover' }}
                      />
                      <div className="flex-grow-1">
                        <div className="fw-semibold">{item.nombre}</div>
                        <div className="text-muted small">
                          SKU: {item.sku} | Stock: {item.stock} u | Marca: {item.marca}
                        </div>
                        <div className="text-muted small">Categoría: {item.categoria}</div>
                        <div className="d-flex flex-wrap align-items-center gap-2 mt-2">
                          <span className="text-muted small">
                            Precio coste: €{item.costo.toFixed(2)} → Precio venta:
                          </span>
                          <div className="input-group input-group-sm" style={{ maxWidth: '180px' }}>
                            <span className="input-group-text">€</span>
                            <input
                              type="number"
                              className="form-control"
                              value={selection.salePrice}
                              onChange={e => onPriceChange(item.sku, e.target.value)}
                            />
                          </div>
                        </div>
                      </div>
                    </label>
                  );
                })
              )}
            </div>
          </div>
          <div className="modal-footer border-0 d-flex justify-content-between">
            <button className="btn btn-light" onClick={onClose}>
              Cancelar
            </button>
            <button className="btn btn-primary" onClick={onConfirm} disabled={selectedCount === 0 || loading}>
              Añadir Seleccionados a la Venta
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

InventorySelectionModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  items: PropTypes.array.isRequired,
  categoryOptions: PropTypes.array.isRequired,
  filters: PropTypes.object.isRequired,
  onFiltersChange: PropTypes.func.isRequired,
  selections: PropTypes.object.isRequired,
  onToggleItem: PropTypes.func.isRequired,
  onToggleAll: PropTypes.func.isRequired,
  onPriceChange: PropTypes.func.isRequired,
  selectedCount: PropTypes.number.isRequired,
  totalCount: PropTypes.number.isRequired,
  onConfirm: PropTypes.func.isRequired,
  loading: PropTypes.bool,
  error: PropTypes.string
};

