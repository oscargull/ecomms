// Panel lateral de navegación para administradores
import { Link, useLocation } from 'react-router-dom';

export default function AdminSidePanel() {
    const location = useLocation();

    const menuSections = [
        {
            title: 'GENERAL',
            items: [
                {
                    icon: 'bi-speedometer2',
                    label: 'Dashboard',
                    path: '/admin/dashboard',
                    description: 'KPIs y métricas clave'
                }
            ]
        },
        {
            title: 'GESTIÓN',
            items: [
                {
                    icon: 'bi-people-fill',
                    label: 'Usuarios',
                    path: '/admin/usuarios',
                    description: 'Clientes, vendedores y proveedores'
                },
                {
                    icon: 'bi-shop',
                    label: 'Negocios',
                    path: '/admin/negocios',
                    description: 'Tiendas y comercios'
                },
                {
                    icon: 'bi-truck',
                    label: 'Entregas',
                    path: '/admin/entregas',
                    description: 'Seguimiento y gestión de entregas'
                }
            ]
        },
        {
            title: 'TECNOLOGÍA',
            items: [
                {
                    icon: 'bi-robot',
                    label: 'IA & ML',
                    path: '/admin/ia',
                    description: 'Servicios de inteligencia artificial'
                }
            ]
        }
    ];

    return (
        <div className="admin-sidepanel">
            <div className="sidepanel-header">
                <div className="admin-badge">
                    <i className="bi bi-shield-fill-check"></i>
                    <span>ADMIN</span>
                </div>
                <small className="text-muted">Panel de Control</small>
            </div>

            <nav className="sidepanel-nav">
                {menuSections.map((section, idx) => (
                    <div key={idx} className="nav-section">
                        <h6 className="section-title">{section.title}</h6>
                        {section.items.map((item, i) => {
                            const isActive = location.pathname === item.path;
                            return (
                                <Link
                                    key={i}
                                    to={item.path}
                                    className={`nav-item ${isActive ? 'active' : ''}`}
                                >
                                    <i className={`bi ${item.icon}`}></i>
                                    <div className="nav-content">
                                        <span className="nav-label">{item.label}</span>
                                        <small className="nav-desc">{item.description}</small>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                ))}
            </nav>
        </div>
    );
}
