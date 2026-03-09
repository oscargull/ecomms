// Componente de controles y filtros para entregas
export default function DeliveryControls({ filters, onFilterChange, deliveryCount }) {
    return (
        <div className="delivery-controls">
            <div className="controls-header">
                <h5>
                    <i className="bi bi-sliders me-2"></i>
                    Controles
                </h5>
                <span className="badge bg-primary">{deliveryCount} activas</span>
            </div>

            <div className="control-group">
                <label>Estado</label>
                <select
                    value={filters.status}
                    onChange={(e) => onFilterChange({ ...filters, status: e.target.value })}
                    className="form-select form-select-sm"
                >
                    <option value="ALL">Todas</option>
                    <option value="EN_CAMINO">En Camino</option>
                    <option value="ENTREGADO">Entregadas</option>
                    <option value="RETRASADA">Retrasadas</option>
                </select>
            </div>

            <div className="control-group">
                <label className="checkbox-label">
                    <input
                        type="checkbox"
                        checked={filters.showRoute}
                        onChange={(e) => onFilterChange({ ...filters, showRoute: e.target.checked })}
                    />
                    Mostrar Rutas
                </label>
            </div>

            <div className="control-group">
                <label className="checkbox-label">
                    <input
                        type="checkbox"
                        checked={filters.autoRefresh}
                        onChange={(e) => onFilterChange({ ...filters, autoRefresh: e.target.checked })}
                    />
                    Auto-actualizar
                    {filters.autoRefresh && (
                        <small className="text-success ms-2">
                            <i className="bi bi-circle-fill pulse-dot"></i> Activo
                        </small>
                    )}
                </label>
            </div>

            <button className="btn btn-sm btn-outline w-100 mt-3">
                <i className="bi bi-arrow-clockwise me-2"></i>
                Actualizar Ahora
            </button>
        </div>
    );
}

