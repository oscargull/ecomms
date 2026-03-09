// Side Panel for VENDEDOR role
import { Link, useLocation } from 'react-router-dom';

export default function VendedorSidePanel({ selectedBusiness }) {
  const location = useLocation();

  const menuSections = [
    {
      title: 'Inicio',
      items: [
        {
          icon: 'bi-house-door',
          label: 'Inicio/Resumen',
          path: '/home',
          description: 'Vista general del negocio',
          disabled: false
        }
      ]
    },
    {
      title: 'Gestión de Negocio',
      items: [
        {
          icon: 'bi-shop',
          label: 'Mi Tienda',
          path: '/vendedor/mi-tienda',
          description: 'Storefront management + basic info',
          disabled: !selectedBusiness
        },
        {
          icon: 'bi-cash-coin',
          label: 'Ventas',
          path: '/vendedor/ventas',
          description: 'Sales (customer orders)',
          disabled: !selectedBusiness
        },
        {
          icon: 'bi-cart-check',
          label: 'Pedidos',
          path: '/vendedor/pedidos',
          description: 'Orders (supplier orders)',
          disabled: !selectedBusiness
        },
        {
          icon: 'bi-clipboard-data',
          label: 'Inventario',
          path: '/vendedor/inventario',
          description: 'Internal stock management',
          disabled: !selectedBusiness
        },
        {
          icon: 'bi-people',
          label: 'Clientes',
          path: '/vendedor/clientes',
          description: 'Customer management',
          disabled: !selectedBusiness
        },
        {
          icon: 'bi-graph-up-arrow',
          label: 'Estadísticas/Reportes',
          path: '/vendedor/estadisticas',
          description: 'Analytics (placeholder)',
          disabled: !selectedBusiness
        }
      ]
    },
    {
      title: 'Configuración de Tienda',
      items: [
        {
          icon: 'bi-gear',
          label: 'Configuración',
          path: '/vendedor/configuracion',
          description: 'Horarios, zonas de entrega, tarifas',
          disabled: !selectedBusiness
        }
      ]
    },
    {
      title: 'Cuenta',
      items: [
        {
          icon: 'bi-question-circle',
          label: 'Ayuda/Soporte',
          path: '/vendedor/ayuda',
          description: 'Ayuda específica para vendedores',
          disabled: false
        }
      ]
    }
  ];

  return (
    <div>
      {selectedBusiness ? (
        <>
          <div className="mb-4 p-3 bg-primary text-white rounded">
            <h6 className="fw-bold mb-1">{selectedBusiness.nombre || 'Mi Negocio'}</h6>
            <small className="opacity-75">
              {selectedBusiness.direccion || 'Sin dirección'}
            </small>
          </div>
        </>
      ) : (
        <div className="alert alert-warning mb-4">
          <small>
            <i className="bi bi-exclamation-triangle me-2"></i>
            Selecciona un negocio para acceder a las funciones
          </small>
        </div>
      )}

      <nav className="nav flex-column">
        {menuSections.map((section, sectionIndex) => (
          <div key={sectionIndex} className="mb-4">
            <h6 className="fw-bold mb-3 text-uppercase text-muted" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>
              {section.title}
            </h6>
            {section.items.map((item, itemIndex) => {
              const isDisabled = item.disabled;
              const isActive = location.pathname === item.path;
              
              if (isDisabled) {
                return (
                  <div
                    key={itemIndex}
                    className="nav-link d-flex align-items-center p-3 mb-2 rounded text-muted"
                    style={{ opacity: 0.5, cursor: 'not-allowed' }}
                    title="Selecciona un negocio primero"
                  >
                    <i className={`bi ${item.icon} me-3 fs-5`}></i>
                    <div className="flex-grow-1">
                      <div className="fw-semibold">{item.label}</div>
                      <small className="d-block">{item.description}</small>
                    </div>
                  </div>
                );
              }

              return (
                <Link
                  key={itemIndex}
                  to={item.path}
                  className={`nav-link d-flex align-items-center p-3 mb-2 rounded text-decoration-none ${
                    isActive ? 'bg-primary text-white' : 'text-dark'
                  }`}
                  style={{
                    transition: 'all 0.2s',
                    cursor: 'pointer',
                    backgroundColor: isActive ? '#0d6efd' : 'transparent'
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.backgroundColor = '#f8f9fa';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }
                  }}
                >
                  <i className={`bi ${item.icon} me-3 fs-5`}></i>
                  <div className="flex-grow-1">
                    <div className="fw-semibold">{item.label}</div>
                    <small className={`d-block ${isActive ? 'text-white opacity-75' : 'text-muted'}`}>
                      {item.description}
                    </small>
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

