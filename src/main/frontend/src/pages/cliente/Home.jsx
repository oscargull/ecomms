import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import 'leaflet/dist/leaflet.css';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Sidebar from '../../components/layout/Sidebar';
import ViewToggle from '../../components/shared/ViewToggle';
import MapView from './components/MapView';
import DashboardView from './components/DashboardView';
import ClienteCatalogo from './components/ClienteCatalogo';
import ChatTab from '../../components/features/chat/ChatTab';
import LocationPrompt from '../../components/shared/LocationPrompt';
import { useAuth } from '../../context/AuthContext';
import { useBusiness } from '../../context/BusinessContext';
import { useCliente } from '../../context/ClienteContext';

function Home() {
    const navigate = useNavigate();
    const { isAuthenticated, userRole, logout, loading: authLoading } = useAuth();
    const { myBusiness, loading: businessLoading } = useBusiness();
    const { myCliente, loading: clienteLoading, clienteId, hasCliente, loadMyCliente } = useCliente();
    const { currentView, setView } = useCliente();
    const [sidePanelOpen, setSidePanelOpen] = useState(true);
    const hasSetInitialView = useRef(false);

    // espera a que la verificación de autenticación se complete antes de redirigir
    useEffect(() => {
        // no redirigir mientras la autenticación aún se está cargando
        if (authLoading) {
            return;
        }
        
        // solo redirigir si la verificación de autenticación está completa y el usuario no está autenticado
        if (!isAuthenticated) {
            navigate('/');
            hasSetInitialView.current = false; // Reset on logout
        }
    }, [isAuthenticated, authLoading, navigate]);

    // sincroniza localización de localStorage a BD si es necesario (para rol CLIENTE)
    
    useEffect(() => {
        if (isAuthenticated && userRole === 'CUSTOMER' && !clienteLoading && myCliente && clienteId) {
            const hasLocationInDB = myCliente?.latitude && myCliente?.longitude;
            const savedLocation = localStorage.getItem('cliente_location');
            
            // si tenemos localización en localStorage pero no en BD, sincronizarla
            if (savedLocation && !hasLocationInDB) {
                const syncLocation = async () => {
                    try {
                        const location = JSON.parse(savedLocation);
                        const { clienteService } = await import('../../services/api/clienteService');
                        await clienteService.updateLocation(clienteId, location.latitud, location.longitud);
                        // Reload cliente to get updated location
                        loadMyCliente();
                    } catch (err) {
                        console.error('Error syncing location to DB:', err);
                    }
                };
                syncLocation();
            }
        }
    }, [isAuthenticated, userRole, clienteLoading, myCliente, clienteId, loadMyCliente]);

    // establece vista por defecto cuando el usuario inicia sesión (solo una vez por sesión)
    useEffect(() => {
        if (isAuthenticated && userRole && !hasSetInitialView.current) {
            // CLIENTE: por defecto catálogo, VENDEDOR/ADMIN: siempre dashboard (sin toggle)
            if (userRole === 'CUSTOMER') {
                setView('catalogo');
            }
            // VENDEDOR y ADMIN siempre ven dashboard, no hay necesidad de establecer vista
            hasSetInitialView.current = true;
        }
    }, [isAuthenticated, userRole, setView]);

    // verifica si VENDEDOR necesita seleccionar negocio
    useEffect(() => {
        if (userRole === 'SELLER' && !businessLoading && !myBusiness) {
            // TODO: Redirect to business selector
            // navigate('/select-business');
        }
    }, [userRole, myBusiness, businessLoading]);

    const handleLoginClick = () => {
        navigate('/');
    };

    const handleRegisterClick = () => {
        navigate('/');
    };

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    // muestra carga mientras se verifica la autenticación
    if (authLoading) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Cargando...</span>
                </div>
            </div>
        );
    }

    // redirige si no está autenticado (será manejado por useEffect, pero retorna null para prevenir render)
    if (!isAuthenticated) {
        return null; // Will redirect
    }

    return (
        <DashboardLayout
            isAuthenticated={isAuthenticated}
            userRole={userRole}
            onLoginClick={handleLoginClick}
            onRegisterClick={handleRegisterClick}
            onLogout={handleLogout}
        >
            <div className="home-page d-flex position-relative h-100" style={{ width: '100%' }}>
                {/* Side Panel */}
                <Sidebar 
                    isOpen={sidePanelOpen} 
                    onClose={() => setSidePanelOpen(false)}
                />

                {/* Main Content Area */}
                <div 
                    className="flex-grow-1 d-flex flex-column h-100"
                    style={{ 
                        width: sidePanelOpen ? 'calc(100% - 280px)' : '100%',
                        transition: 'width 0.3s ease',
                        minWidth: 0,
                        overflow: 'hidden'
                    }}
                >
                    {/* Top Bar with View Toggle (only for CLIENTE) */}
                    <div className="bg-white border-bottom p-3 d-flex justify-content-between align-items-center" style={{ flexShrink: 0 }}>
                        <div>
                            <button
                                className="btn btn-outline-secondary me-3"
                                onClick={() => setSidePanelOpen(!sidePanelOpen)}
                                aria-label="Toggle side panel"
                            >
                                <i className={`bi bi-${sidePanelOpen ? 'chevron-left' : 'list'}`}></i>
                            </button>
                        </div>
                        {userRole === 'CUSTOMER' && <ViewToggle />}
                    </div>

                    {/* Content Area - Fixed height, allows internal scrolling */}
                    <div 
                        className="flex-grow-1 position-relative" 
                        style={{ 
                            overflow: 'hidden',
                            minHeight: 0 // Important for flex children to respect overflow
                        }}
                    >
                        {userRole === 'SELLER' || userRole === 'ADMIN' ? (
                            // vendedor y admin siempre ven el dashboard
                            <DashboardView />
                        ) : currentView === 'map' ? (
                            <MapView />
                        ) : currentView === 'catalogo' ? (
                            <ClienteCatalogo />
                        ) : (
                            <DashboardView />
                        )}
                    </div>
                </div>

                {/* Chat Tab (floating, bottom-right) */}
                <ChatTab />
                
                {/* Location Prompt for CLIENTE users */}
                {userRole === 'CUSTOMER' && !clienteLoading && clienteId && (
                    <LocationPrompt 
                        clienteId={clienteId}
                        hasLocationInDB={!!(myCliente?.latitude && myCliente?.longitude)}
                        onLocationSaved={(location) => {
                            console.log('Location saved:', location);
                            // recarga cliente para obtener localización actualizada
                            loadMyCliente();
                        }}
                    />
                )}
            </div>
        </DashboardLayout>
    );
}

export default Home;


