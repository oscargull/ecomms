// componente de barra de navegación principal con Bootstrap - diseño minimalista
import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import CartButton from '../features/cart/CartButton';

export default function Navbar({ isAuthenticated = false, userRole = null, onLoginClick, onRegisterClick, onLogout }) {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const auth = useAuth();
  const effectiveUserRole = userRole || auth?.userRole;
  const effectiveIsAuthenticated = isAuthenticated || auth?.isAuthenticated;

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const handleLogoClick = () => {
    if (effectiveIsAuthenticated) {
      // navega a vista por defecto (catálogo para CLIENTE, mapa para VENDEDOR)
      navigate('/home');
    } else {
      navigate('/');
    }
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark" style={{ backgroundColor: '#2563eb' }}>
      <div className="container-fluid">
        {/* Brand/Logo */}
        <Link 
          className="navbar-brand d-flex align-items-center" 
          to={effectiveIsAuthenticated ? "/home" : "/"}
          onClick={handleLogoClick}
          style={{ cursor: 'pointer' }}
        >
          <span className="fw-bold">Amazin</span>
        </Link>

        {/* Mobile menu toggle button */}
        <button
          className="navbar-toggler"
          type="button"
          onClick={toggleMenu}
          aria-controls="navbarNav"
          aria-expanded={isMenuOpen}
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Collapsible menu */}
        <div className={`collapse navbar-collapse ${isMenuOpen ? 'show' : ''}`} id="navbarNav">
          {/* Right side actions */}
          <ul className="navbar-nav ms-auto d-flex align-items-center">
            {!effectiveIsAuthenticated ? (
              <>
                <li className="nav-item">
                  <button
                    className="btn btn-outline-light me-2"
                    onClick={() => {
                      if (onLoginClick) onLoginClick();
                      setIsMenuOpen(false);
                    }}
                  >
                    Iniciar Sesión
                  </button>
                </li>
                <li className="nav-item">
                  <button
                    className="btn btn-light"
                    onClick={() => {
                      if (onRegisterClick) onRegisterClick();
                      setIsMenuOpen(false);
                    }}
                  >
                    Registrarse
                  </button>
                </li>
              </>
            ) : (
              <>
                {/* Bell icon (placeholder) */}
                <li className="nav-item">
                  <button
                    className="btn btn-link text-white text-decoration-none"
                    aria-label="Notificaciones"
                    style={{ padding: '0.5rem' }}
                  >
                    <i className="bi bi-bell fs-5"></i>
                  </button>
                </li>

                {/* Cart Button - only for CLIENTE */}
                {effectiveUserRole === 'CUSTOMER' && (
                  <li className="nav-item">
                    <CartButton />
                  </li>
                )}

                {/* Profile Dropdown */}
                <li className="nav-item dropdown">
                  <a
                    className="nav-link dropdown-toggle d-flex align-items-center"
                    href="#"
                    role="button"
                    data-bs-toggle="dropdown"
                    aria-expanded="false"
                  >
                    <i className="bi bi-person-circle me-1 fs-5"></i>
                    <span>Perfil</span>
                  </a>
                  <ul className="dropdown-menu dropdown-menu-end">
                    <li>
                      <Link className="dropdown-item" to="/dashboard" onClick={() => setIsMenuOpen(false)}>
                        <i className="bi bi-speedometer2 me-2"></i>Panel
                      </Link>
                    </li>
                    <li><hr className="dropdown-divider" /></li>
                    <li>
                      <button className="dropdown-item" onClick={() => {
                        if (onLogout) onLogout();
                        setIsMenuOpen(false);
                      }}>
                        <i className="bi bi-box-arrow-right me-2"></i>Cerrar Sesión
                      </button>
                    </li>
                  </ul>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}

