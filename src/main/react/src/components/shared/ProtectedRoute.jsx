import { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * Componente para proteger rutas que requieren autenticación.
 * Espera a que la verificación de autenticación termine antes de redirigir.
 */
export default function ProtectedRoute({ children, requiredRole = null }) {
  const { isAuthenticated, userRole, loading } = useAuth();
  const location = useLocation();

  // Esperar a que termine la verificación de autenticación
  if (loading) {
    // Mostrar un loader mientras se verifica la autenticación
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
      </div>
    );
  }

  // Si no está autenticado, redirigir al login guardando la ubicación para volver después
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Si se requiere un rol específico y el usuario no lo tiene, redirigir según su rol
  if (requiredRole && userRole !== requiredRole) {
    // Redirigir según el rol del usuario
    if (userRole === 'CLIENTE') {
      return <Navigate to="/home" replace />;
    } else if (userRole === 'VENDEDOR') {
      return <Navigate to="/vendedor/mi-tienda" replace />;
    } else if (userRole === 'ADMIN') {
      return <Navigate to="/admin/dashboard" replace />;
    }
    // Si no tiene ningún rol válido, redirigir al login
    return <Navigate to="/login" replace />;
  }

  // Usuario autenticado y con el rol correcto (si se requiere)
  return children;
}

