// Componente de filtros para la gestión de negocios
export default function BusinessFilters({ filters, onFilterChange }) {
    return (
        <div className="filters-bar">
            <div className="filter-group">
                <label>Tipo</label>
                <select
                    value={filters.tipo}
                    onChange={(e) => onFilterChange({ ...filters, tipo: e.target.value })}
                    className="form-select"
                >
                    <option value="ALL">Todos</option>
                    <option value="SUPERMERCADO">Supermercado</option>
                    <option value="PANADERIA">Panadería</option>
                    <option value="RESTAURANTE">Restaurante</option>
                </select>
            </div>

            <div className="filter-group">
                <label>Estado</label>
                <select
                    value={filters.status}
                    onChange={(e) => onFilterChange({ ...filters, status: e.target.value })}
                    className="form-select"
                >
                    <option value="ALL">Todos</option>
                    <option value="ACTIVE">Activos</option>
                    <option value="INACTIVE">Inactivos</option>
                </select>
            </div>

            <div className="filter-group flex-grow-1">
                <label>Buscar</label>
                <div className="search-input">
                    <i className="bi bi-search"></i>
                    <input
                        type="text"
                        placeholder="Buscar por nombre o ciudad..."
                        value={filters.search}
                        onChange={(e) => onFilterChange({ ...filters, search: e.target.value })}
                        className="form-control"
                    />
                </div>
            </div>
        </div>
    );
}

