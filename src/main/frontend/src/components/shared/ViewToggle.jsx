// View Toggle component for switching between Map and Dashboard/Catalogo views
import { useCliente } from '../../context/ClienteContext';
import { useAuth } from '../../context/AuthContext';

export default function ViewToggle() {
  const { currentView, setView } = useCliente();
  const { userRole } = useAuth();

  // Determine the alternate view based on user role
  const alternateView = userRole === 'CUSTOMER' ? 'catalogo' : 'dashboard';
  const alternateLabel = userRole === 'CUSTOMER' ? 'Catálogo' : 'Dashboard';
  const alternateIcon = userRole === 'CUSTOMER' ? 'bi-grid-3x3-gap' : 'bi-speedometer2';

  return (
    <div className="btn-group" role="group" aria-label="View toggle">
      
      <button
        type="button"
        className={`btn ${currentView === alternateView ? 'btn-primary' : 'btn-outline-primary'}`}
        onClick={() => setView(alternateView)}
        disabled={currentView === alternateView}
      >
        <i className={`bi ${alternateIcon} me-2`}></i>
        {alternateLabel}
      </button>
      <button
        type="button"
        className={`btn ${currentView === 'map' ? 'btn-primary' : 'btn-outline-primary'}`}
        onClick={() => setView('map')}
        disabled={currentView === 'map'}
      >
        <i className="bi bi-map me-2"></i>
        Vista Mapa
      </button>
    </div>
  );
}

