// componente de barra lateral con items de menú basados en rol
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useBusiness } from '../../context/BusinessContext';
import ClienteSidePanel from '../navigation/ClienteSidePanel';
import VendedorSidePanel from '../navigation/VendedorSidePanel';
import AdminSidePanel from '../navigation/AdminSidePanel';

export default function Sidebar({ isOpen, onClose }) {
  const { userRole, isAuthenticated } = useAuth();
  const { myBusiness } = useBusiness();
  console.log(myBusiness);

  // no mostrar panel lateral si no está autenticado
  if (!isAuthenticated || !userRole) {
    return null;
  }

  return (
    <div 
      className={`side-panel border-end ${isOpen ? 'open' : 'closed'}`}
      style={{
        width: isOpen ? '280px' : '0',
        minWidth: isOpen ? '280px' : '0',
        transition: 'width 0.3s ease, min-width 0.3s ease',
        overflow: 'hidden',
        position: 'relative',
        height: '100%',
        boxShadow: isOpen ? '2px 0 8px rgba(0,0,0,0.05)' : 'none',
        flexShrink: 0,
        backgroundColor: '#F8F9FA',
        borderRight: '1px solid #E5E7EB'
      }}
    >
      {isOpen && (
        <div className="h-100 overflow-y-auto" style={{ width: '280px' }}>
          {userRole === 'CLIENTE' && <ClienteSidePanel />}
          {userRole === 'VENDEDOR' && <VendedorSidePanel selectedBusiness={myBusiness} />}
          {userRole === 'ADMIN' && <AdminSidePanel />}
        </div>
      )}
    </div>
  );
}

