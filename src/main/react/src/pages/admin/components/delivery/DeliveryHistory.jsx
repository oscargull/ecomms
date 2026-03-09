// Componente de historial de entregas
import { useState, useEffect } from 'react';

export default function DeliveryHistory() {
    const [history, setHistory] = useState([]);
    const [filters, setFilters] = useState({
        dateFrom: '',
        dateTo: '',
        status: 'ALL'
    });

    useEffect(() => {
        fetchHistory();
    }, [filters]);

    const fetchHistory = async () => {
        // TODO: Llamada a la API
        setHistory([
            {
                id: 1,
                compraId: 120,
                customer: 'Ana López',
                fecha: '2025-01-15T12:00:00',
                duration: 25,
                distance: 5.2,
                stops: 3,
                estado: 'ENTREGADO'
            },
            {
                id: 2,
                compraId: 121,
                customer: 'Carlos Ruiz',
                fecha: '2025-01-15T13:30:00',
                duration: 18,
                distance: 3.8,
                stops: 2,
                estado: 'ENTREGADO'
            }
        ]);
    };

    return (
        <div className="delivery-history">
            <div className="history-filters">
                <input
                    type="date"
                    value={filters.dateFrom}
                    onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
                    className="form-control"
                />
                <input
                    type="date"
                    value={filters.dateTo}
                    onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
                    className="form-control"
                />
                <select
                    value={filters.status}
                    onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                    className="form-select"
                >
                    <option value="ALL">Todos</option>
                    <option value="ENTREGADO">Entregados</option>
                    <option value="CANCELADO">Cancelados</option>
                </select>
            </div>

            <div className="data-table-container">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Cliente</th>
                            <th>Fecha</th>
                            <th>Duración</th>
                            <th>Distancia</th>
                            <th>Paradas</th>
                            <th>Estado</th>
                        </tr>
                    </thead>
                    <tbody>
                        {history.map(item => (
                            <tr key={item.id}>
                                <td>#{item.compraId}</td>
                                <td>{item.customer}</td>
                                <td>{new Date(item.fecha).toLocaleString('es-ES')}</td>
                                <td>{item.duration}m</td>
                                <td>{item.distance}km</td>
                                <td>{item.stops}</td>
                                <td>
                                    <span className="status-badge active">{item.estado}</span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

