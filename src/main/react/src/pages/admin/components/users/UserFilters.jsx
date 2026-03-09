// Componente de filtros para la tabla de usuarios
export default function UserFilters({ filters, onFilterChange }) {
    return (
        <div className="filters-bar">
            <div className="filter-group">
                <label>Rol</label>
                <select
                    value={filters.role}
                    onChange={(e) => onFilterChange({ ...filters, role: e.target.value })}
                    className="form-select"
                >
                    <option value="ALL">Todos</option>
                    <option value="CLIENTE">Clientes</option>
                    <option value="VENDEDOR">Vendedores</option>
                    <option value="PROVEEDOR">Proveedores</option>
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
                        placeholder="Buscar por nombre, email o usuario..."
                        value={filters.search}
                        onChange={(e) => onFilterChange({ ...filters, search: e.target.value })}
                        className="form-control"
                    />
                </div>
            </div>
        </div>
    );
}

