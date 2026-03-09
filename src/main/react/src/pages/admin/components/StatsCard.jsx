// Componente para mostrar tarjetas de estadísticas en el dashboard de administración
export default function StatsCard({ icon, title, value, trend, badge, color = 'primary' }) {
    return (
        <div className={`stats-card stats-${color}`}>
            <div className="stats-icon">
                <i className={`bi ${icon}`}></i>
            </div>
            <div className="stats-content">
                <h6 className="stats-title">{title}</h6>
                <div className="stats-value">{value}</div>
                {trend !== undefined && (
                    <div className={`stats-trend ${trend >= 0 ? 'positive' : 'negative'}`}>
                        <i className={`bi bi-arrow-${trend >= 0 ? 'up' : 'down'}`}></i>
                        {Math.abs(trend)}%
                    </div>
                )}
                {badge && (
                    <span className="stats-badge">{badge}</span>
                )}
            </div>
        </div>
    );
}
