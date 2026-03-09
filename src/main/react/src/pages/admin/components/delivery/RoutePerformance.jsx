// Componente de métricas de rendimiento de rutas
import { useState, useEffect } from 'react';

export default function RoutePerformance() {
    const [metrics, setMetrics] = useState({
        avgDuration: 0,
        avgDistance: 0,
        totalDeliveries: 0,
        successRate: 0,
        avgStops: 0
    });

    useEffect(() => {
        fetchMetrics();
    }, []);

    const fetchMetrics = async () => {
        // TODO: Llamada a la API
        setMetrics({
            avgDuration: 22,
            avgDistance: 4.5,
            totalDeliveries: 156,
            successRate: 98.5,
            avgStops: 2.8
        });
    };

    return (
        <div className="route-performance">
            <div className="row g-4 mb-4">
                <div className="col-md-3">
                    <div className="metric-card">
                        <i className="bi bi-clock-history"></i>
                        <div className="metric-value">{metrics.avgDuration}m</div>
                        <div className="metric-label">Duración Promedio</div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="metric-card">
                        <i className="bi bi-signpost-2"></i>
                        <div className="metric-value">{metrics.avgDistance}km</div>
                        <div className="metric-label">Distancia Promedio</div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="metric-card">
                        <i className="bi bi-box-seam"></i>
                        <div className="metric-value">{metrics.totalDeliveries}</div>
                        <div className="metric-label">Total Entregas</div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="metric-card">
                        <i className="bi bi-check-circle"></i>
                        <div className="metric-value">{metrics.successRate}%</div>
                        <div className="metric-label">Tasa de Éxito</div>
                    </div>
                </div>
            </div>

            <div className="performance-chart-placeholder">
                <h5>Rendimiento de Rutas (Últimos 30 días)</h5>
                <p className="text-muted">Gráfico de rendimiento aquí (Chart.js o similar)</p>
            </div>
        </div>
    );
}

