import MainLayout from '../../components/layout/MainLayout';
import GridContainer from '../../components/grid/GridContainer';
import GridRow from '../../components/grid/GridRow';
import GridColumn from '../../components/grid/GridColumn';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

function About() {
    const { isAuthenticated, userRole, logout } = useAuth();
    const navigate = useNavigate();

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

    return (
        <MainLayout
            isAuthenticated={isAuthenticated}
            userRole={userRole}
            onLoginClick={handleLoginClick}
            onRegisterClick={handleRegisterClick}
            onLogout={handleLogout}
        >
            <div className="container-fluid py-5">
                <GridContainer>
                    <GridRow>
                        <GridColumn lg={10} className="mx-auto">
                            <h1 className="display-4 fw-bold mb-4">Acerca de Amazin</h1>
                            
                            <div className="mb-5">
                                <h2 className="h3 mb-3">¿Qué es Amazin?</h2>
                                <p className="lead">
                                    Amazin es una plataforma de comercio local inteligente diseñada para 
                                    conectar clientes y vendedores en tu comunidad. Facilitamos la búsqueda 
                                    de productos, la gestión de pedidos y el seguimiento de entregas.
                                </p>
                            </div>

                            <GridRow gutter={4} className="mb-5">
                                <GridColumn md={6}>
                                    <div className="card h-100 border-0 shadow-sm">
                                        <div className="card-body">
                                            <h3 className="card-title">
                                                <i className="bi bi-people-fill text-primary me-2"></i>
                                                Para Clientes
                                            </h3>
                                            <p className="card-text">
                                                Descubre productos locales, realiza pedidos de forma sencilla, 
                                                sigue el estado de tus compras y mantén un registro de tus 
                                                tiendas favoritas.
                                            </p>
                                        </div>
                                    </div>
                                </GridColumn>

                                <GridColumn md={6}>
                                    <div className="card h-100 border-0 shadow-sm">
                                        <div className="card-body">
                                            <h3 className="card-title">
                                                <i className="bi bi-shop text-success me-2"></i>
                                                Para Vendedores
                                            </h3>
                                            <p className="card-text">
                                                Gestiona tu inventario, procesa pedidos de clientes, 
                                                administra proveedores y accede a estadísticas detalladas 
                                                de tu negocio.
                                            </p>
                                        </div>
                                    </div>
                                </GridColumn>
                            </GridRow>

                            <div className="mb-5">
                                <h2 className="h3 mb-3">Características Principales</h2>
                                <ul className="list-group">
                                    <li className="list-group-item d-flex align-items-center">
                                        <i className="bi bi-check-circle-fill text-success me-3"></i>
                                        <div>
                                            <strong>Búsqueda Inteligente:</strong> Encuentra productos usando 
                                            códigos de barras y datos de OpenFoodFacts
                                        </div>
                                    </li>
                                    <li className="list-group-item d-flex align-items-center">
                                        <i className="bi bi-check-circle-fill text-success me-3"></i>
                                        <div>
                                            <strong>Mapas Interactivos:</strong> Visualiza ubicaciones de 
                                            negocios y proveedores en mapas interactivos
                                        </div>
                                    </li>
                                    <li className="list-group-item d-flex align-items-center">
                                        <i className="bi bi-check-circle-fill text-success me-3"></i>
                                        <div>
                                            <strong>Gestión de Inventario:</strong> Control completo del 
                                            inventario con alertas de stock bajo
                                        </div>
                                    </li>
                                    <li className="list-group-item d-flex align-items-center">
                                        <i className="bi bi-check-circle-fill text-success me-3"></i>
                                        <div>
                                            <strong>Seguimiento de Pedidos:</strong> Monitorea el estado 
                                            de tus pedidos en tiempo real
                                        </div>
                                    </li>
                                    <li className="list-group-item d-flex align-items-center">
                                        <i className="bi bi-check-circle-fill text-success me-3"></i>
                                        <div>
                                            <strong>Estadísticas y Reportes:</strong> Accede a análisis 
                                            detallados de ventas y rendimiento
                                        </div>
                                    </li>
                                </ul>
                            </div>

                            <div className="bg-light p-4 rounded">
                                <h3 className="h4 mb-3">Tecnologías Utilizadas</h3>
                                <p className="mb-0">
                                    Amazin utiliza tecnologías modernas como React, Bootstrap, Leaflet para mapas, 
                                    y se integra con APIs externas como OpenStreetMap y OpenFoodFacts para 
                                    proporcionar una experiencia completa y actualizada.
                                </p>
                            </div>
                        </GridColumn>
                    </GridRow>
                </GridContainer>
            </div>
        </MainLayout>
    );
}

export default About;


