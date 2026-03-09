import PropTypes from 'prop-types';

/**
 * Componente de filtros y controles para productos en venta
 */
export default function ProductFilters({
  searchTerm,
  onSearchChange,
  categoryFilter,
  onCategoryChange,
  sortOption,
  onSortChange,
  categoryOptions,
  viewMode,
  onViewModeChange,
  onAddProduct
}) {
  return (
    <div className="border rounded-4 p-3 mb-4 shadow-sm">
      <div className="d-flex flex-wrap gap-3 align-items-center">
        <div className="flex-grow-1" style={{ minWidth: '220px' }}>
          <div className="input-group">
            <span className="input-group-text bg-white border-end-0">
              <i className="bi bi-search text-muted"></i>
            </span>
            <input
              type="text"
              className="form-control border-start-0"
              placeholder="Buscar productos..."
              value={searchTerm}
              onChange={e => onSearchChange(e.target.value)}
            />
          </div>
        </div>
        <div>
          <label className="form-label small text-muted mb-1">Categoría</label>
          <select
            className="form-select"
            value={categoryFilter}
            onChange={e => onCategoryChange(e.target.value)}
          >
            <option value="all">Todas</option>
            {categoryOptions.map(category => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="form-label small text-muted mb-1">Ordenar</label>
          <select
            className="form-select"
            value={sortOption}
            onChange={e => onSortChange(e.target.value)}
          >
            <option value="recent">Más recientes</option>
            <option value="priceAsc">Precio: menor a mayor</option>
            <option value="priceDesc">Precio: mayor a menor</option>
            <option value="stock">Stock</option>
          </select>
        </div>
        <div className="ms-auto d-flex flex-wrap gap-2">
          <button
            className="btn btn-outline-secondary d-flex align-items-center"
            onClick={() => onViewModeChange(viewMode === 'table' ? 'card' : 'table')}
          >
            <i className="bi bi-arrow-repeat me-2"></i>
            Vista: {viewMode === 'table' ? 'Lista' : 'Cuadrícula'}
          </button>
          <button className="btn btn-primary" onClick={onAddProduct}>
            <i className="bi bi-plus-circle me-2"></i>
            Añadir Producto a la Venta
          </button>
        </div>
      </div>
    </div>
  );
}

ProductFilters.propTypes = {
  searchTerm: PropTypes.string.isRequired,
  onSearchChange: PropTypes.func.isRequired,
  categoryFilter: PropTypes.string.isRequired,
  onCategoryChange: PropTypes.func.isRequired,
  sortOption: PropTypes.string.isRequired,
  onSortChange: PropTypes.func.isRequired,
  categoryOptions: PropTypes.array.isRequired,
  viewMode: PropTypes.oneOf(['table', 'card']).isRequired,
  onViewModeChange: PropTypes.func.isRequired,
  onAddProduct: PropTypes.func.isRequired
};

