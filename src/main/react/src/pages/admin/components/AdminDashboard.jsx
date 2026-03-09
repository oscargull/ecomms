// Dashboard principal de administración con estadísticas, actividad y salud de servicios
import { useState, useEffect } from 'react';
import StatsCard from './StatsCard';
import ActivityFeed from './ActivityFeed';
import ServiceHealth from './ServiceHealth';
import { adminService } from '../../../services/api/adminService';
import { Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Tooltip,
    Legend
} from 'chart.js';

// Registro de componentes de Chart.js (comentario en español para futuras extensiones)
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend);

export default function AdminDashboard() {
    const [stats, setStats] = useState({
        users: { total: 0, growth: 0 },
        businesses: { total: 0, pending: 0, growth: 0 },
        deliveries: { total: 0, today: 0, growth: 0 },
        revenue: { total: 0, growth: 0 },
        revenueSeriesPerMinute: []
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [showRevenueModal, setShowRevenueModal] = useState(false);

    useEffect(() => {
        const loadStats = async () => {
            setLoading(true);
            setError(null);
            try {
                const data = await adminService.getDashboardStats();
                // Comentario en español: normalizamos estructura mínima para que el dashboard sea robusto a campos opcionales.
                setStats({
                    users: data.users || { total: 0, growth: 0 },
                    businesses: data.businesses || { total: 0, pending: 0, growth: 0 },
                    deliveries: data.deliveries || { total: 0, today: 0, growth: 0 },
                    revenue: data.revenue || { total: 0, growth: 0 },
                    revenueSeriesPerMinute: Array.isArray(data.revenueSeriesPerMinute)
                        ? data.revenueSeriesPerMinute
                        : []
                });
            } catch (e) {
                console.error('Error cargando estadísticas de admin dashboard', e);
                setError('No se pudieron cargar las estadísticas del dashboard.');
            } finally {
                setLoading(false);
            }
        };

        loadStats();
    }, []);

    const handleOpenRevenueModal = () => {
        setShowRevenueModal(true);
    };

    const handleCloseRevenueModal = () => {
        setShowRevenueModal(false);
    };

    const revenueChartData = {
        labels: stats.revenueSeriesPerMinute.map((p) =>
            new Date(p.timestamp).toLocaleTimeString('es-ES', {
                hour: '2-digit',
                minute: '2-digit'
            })
        ),
        datasets: [
            {
                label: 'Ingresos por minuto (€)',
                data: stats.revenueSeriesPerMinute.map((p) => p.amount),
                borderColor: 'rgba(255, 193, 7, 1)',
                backgroundColor: 'rgba(255, 193, 7, 0.2)',
                tension: 0.3,
                pointRadius: 0,
                fill: true
            }
        ]
    };

    const revenueChartOptions = {
        responsive: true,
        plugins: {
            legend: {
                display: true
            },
            tooltip: {
                callbacks: {
                    label: (context) => `€${Number(context.parsed.y).toFixed(4)}`
                }
            }
        },
        scales: {
            x: {
                title: { display: true, text: 'Tiempo (últimos minutos)' }
            },
            y: {
                title: { display: true, text: 'Ingresos (€)' },
                ticks: {
                    callback: (value) => `€${value}`
                }
            }
        }
    };

    return (
        <div className="admin-view">
            <div className="view-header d-flex justify-content-between align-items-center flex-wrap gap-3">
                <div>
                    <h1>Dashboard</h1>
                    <p className="text-muted mb-0">Vista general del sistema</p>
                </div>
                {loading && <span className="text-muted small">Actualizando métricas…</span>}
            </div>

            {error && (
                <div className="alert alert-danger my-3" role="alert">
                    {error}
                </div>
            )}

            <div className="row g-4 mb-4">
                <div className="col-md-3">
                    <StatsCard
                        icon="bi-people-fill"
                        title="Usuarios"
                        value={stats.users.total}
                        trend={stats.users.growth}
                        color="primary"
                    />
                </div>
                <div className="col-md-3">
                    <StatsCard
                        icon="bi-shop"
                        title="Negocios"
                        value={stats.businesses.total}
                        badge={`${stats.businesses.pending} pendientes`}
                        color="success"
                    />
                </div>
                <div className="col-md-3">
                    <StatsCard
                        icon="bi-cart-check"
                        title="Entregas"
                        value={stats.deliveries.total}
                        badge={`${stats.deliveries.today} hoy`}
                        color="info"
                    />
                </div>
                <div className="col-md-3">
                    <StatsCard
                        icon="bi-currency-euro"
                        title="Ingresos"
                        value={
                            typeof stats.revenue.total === 'number' || typeof stats.revenue.total === 'string'
                                ? `€${Number(stats.revenue.total).toLocaleString()}`
                                : '€0'
                        }
                        trend={stats.revenue.growth}
                        color="warning"
                        onClick={handleOpenRevenueModal}
                    />
                </div>
            </div>

            <div className="row g-4">
                <div className="col-lg-8">
                    <ActivityFeed />
                </div>
                <div className="col-lg-4">
                    <ServiceHealth />
                </div>
            </div>

            {showRevenueModal && (
                <div className="modal fade show d-block" tabIndex="-1" role="dialog">
                    <div className="modal-dialog modal-lg modal-dialog-centered" role="document">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">Ingresos por minuto (demo)</h5>
                                <button
                                    type="button"
                                    className="btn-close"
                                    onClick={handleCloseRevenueModal}
                                ></button>
                            </div>
                            <div className="modal-body">
                                {stats.revenueSeriesPerMinute.length === 0 ? (
                                    <p className="text-muted mb-0">
                                        No hay datos de ingresos disponibles todavía.
                                    </p>
                                ) : (
                                    <Line data={revenueChartData} options={revenueChartOptions} />
                                )}
                                <p className="text-muted small mt-3">
                                    Estos datos se generan a partir de las comisiones de pedidos entregados y de la
                                    suscripción Amazin Plus. En un entorno real se alimentarían desde un agregado
                                    de métricas (OLAP / Redis).
                                </p>
                            </div>
                            <div className="modal-footer">
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={handleCloseRevenueModal}
                                >
                                    Cerrar
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
