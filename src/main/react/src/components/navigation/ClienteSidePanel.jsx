// Side Panel for CLIENTE role - Improved structure and styling
import { Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { useCliente } from '../../context/ClienteContext';

export default function ClienteSidePanel() {
  const location = useLocation();
  const { currentView, setView } = useCliente();
  const [expandedCategories, setExpandedCategories] = useState(false);

  // Primary Actions
  const primaryActions = [
    {
      icon: 'bi-house-door',
      label: 'Inicio',
      path: '/home',
      description: 'Dashboard principal',
      isActive: location.pathname === '/home' && currentView !== 'map'
    },
    {
      icon: 'bi-receipt-cutoff',
      label: 'Mis Pedidos',
      path: '/pedidos',
      description: 'Historial y seguimiento',
      badge: null // TODO: Add pending orders count
    },
    {
      icon: 'bi-shop',
      label: 'Tiendas',
      path: '/tiendas',
      description: 'Explorar tiendas disponibles',
      isActive: location.pathname === '/tiendas'
    },
    {
      icon: 'bi-heart',
      label: 'Favoritos',
      path: '/favoritos',
      description: 'Productos y tiendas favoritas',
      isActive: location.pathname === '/favoritos'
    }
  ];

  // Categories (expandable)
  const categories = [
    { name: 'Alimentos', subcategories: ['Frutas', 'Verduras', 'Carnes', 'Lácteos'] },
    { name: 'Bebidas', subcategories: ['Refrescos', 'Agua', 'Jugos', 'Bebidas Alcohólicas'] },
    { name: 'Limpieza', subcategories: ['Hogar', 'Personal'] },
    { name: 'Otros', subcategories: [] }
  ];

  const handleInicioClick = (e) => {
    e.preventDefault();
    setView('catalogo');
    // Navigate will be handled by Link
  };

  return (
    <div style={{ backgroundColor: '#F8F9FA', height: '100%', padding: '1rem 0' }}>
      {/* Primary Actions */}
      <div className="mb-4">
        <h6 className="text-uppercase text-muted fw-bold mb-3 px-3" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>
          Acciones Principales
        </h6>
        <nav className="nav flex-column">
          {primaryActions.map((item, index) => {
            const isActive = item.isActive || location.pathname === item.path;
            return (
              <Link
                key={index}
                to={item.path}
                onClick={item.label === 'Inicio' ? handleInicioClick : undefined}
                className={`nav-link d-flex align-items-center px-3 py-2 mb-1 text-decoration-none ${
                  isActive ? 'active' : ''
                }`}
                style={{
                  transition: 'all 0.2s',
                  cursor: 'pointer',
                  backgroundColor: isActive ? '#E3F2FD' : 'transparent',
                  borderLeft: isActive ? '3px solid #2563eb' : '3px solid transparent',
                  color: isActive ? '#2563eb' : '#212529'
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = '#F0F0F0';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }
                }}
              >
                <i className={`bi ${item.icon} me-3`} style={{ fontSize: '1.1rem', width: '20px' }}></i>
                <div className="flex-grow-1">
                  <div className="d-flex align-items-center">
                    <span className="fw-semibold" style={{ fontSize: '0.95rem' }}>{item.label}</span>
                    {item.badge && (
                      <span className="badge bg-danger rounded-pill ms-2" style={{ fontSize: '0.65rem' }}>
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <small className="text-muted d-block" style={{ fontSize: '0.75rem' }}>
                    {item.description}
                  </small>
                </div>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Categories */}
      <div className="mb-4">
        <div
          className="d-flex align-items-center justify-content-between px-3 py-2 mb-1"
          style={{ cursor: 'pointer' }}
          onClick={() => setExpandedCategories(!expandedCategories)}
        >
          <div className="d-flex align-items-center">
            <i className="bi bi-grid-3x3-gap me-3" style={{ fontSize: '1.1rem', width: '20px' }}></i>
            <span className="fw-semibold" style={{ fontSize: '0.95rem' }}>Categorías</span>
          </div>
          <i
            className={`bi bi-chevron-${expandedCategories ? 'up' : 'down'}`}
            style={{ fontSize: '0.8rem' }}
          ></i>
        </div>
        {expandedCategories && (
          <div className="px-3">
            {categories.map((category, idx) => (
              <div key={idx} className="mb-2">
                <div className="fw-semibold text-muted mb-1" style={{ fontSize: '0.85rem', paddingLeft: '2rem' }}>
                  {category.name}
                </div>
                {category.subcategories.length > 0 && (
                  <div style={{ paddingLeft: '2.5rem' }}>
                    {category.subcategories.map((sub, subIdx) => (
                      <Link
                        key={subIdx}
                        to={`/categoria/${category.name.toLowerCase()}/${sub.toLowerCase()}`}
                        className="d-block text-muted text-decoration-none mb-1"
                        style={{ fontSize: '0.8rem' }}
                      >
                        {sub}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* User Section */}
      <div className="border-top pt-3">
        <h6 className="text-uppercase text-muted fw-bold mb-3 px-3" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>
          Mi Cuenta
        </h6>
        <nav className="nav flex-column">
          {[
            {
              icon: 'bi-geo-alt',
              label: 'Direcciones',
              path: '/direcciones',
              description: 'Direcciones de entrega'
            },
            {
              icon: 'bi-credit-card',
              label: 'Métodos de Pago',
              path: '/pagos',
              description: 'Tarjetas y métodos guardados'
            },
            {
              icon: 'bi-question-circle',
              label: 'Ayuda/Soporte',
              path: '/ayuda',
              description: 'Centro de ayuda'
            }
          ].map((item, index) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={index}
                to={item.path}
                className={`nav-link d-flex align-items-center px-3 py-2 mb-1 text-decoration-none ${
                  isActive ? 'active' : ''
                }`}
                style={{
                  transition: 'all 0.2s',
                  cursor: 'pointer',
                  backgroundColor: isActive ? '#E3F2FD' : 'transparent',
                  borderLeft: isActive ? '3px solid #2563eb' : '3px solid transparent',
                  color: isActive ? '#2563eb' : '#212529'
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = '#F0F0F0';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }
                }}
              >
                <i className={`bi ${item.icon} me-3`} style={{ fontSize: '1.1rem', width: '20px' }}></i>
                <div className="flex-grow-1">
                  <span className="fw-semibold" style={{ fontSize: '0.95rem' }}>{item.label}</span>
                  <small className="text-muted d-block" style={{ fontSize: '0.75rem' }}>
                    {item.description}
                  </small>
                </div>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

