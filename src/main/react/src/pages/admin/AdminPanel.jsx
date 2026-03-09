// Panel principal de administración con sidebar y rutas
import { useState } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import AdminSidePanel from '../../components/navigation/AdminSidePanel';
import AdminDashboard from './components/AdminDashboard';
import AdminUsuarios from './components/AdminUsuarios';
import AdminNegocios from './components/AdminNegocios';
import AdminEntregas from './components/AdminEntregas';
import AdminIA from './components/AdminIA';
import { useAuth } from '../../context/AuthContext';
import './components/AdminComponents.css';
import './AdminPanel.css';

export default function AdminPanel() {
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const navigate = useNavigate();
    const { logout } = useAuth();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <div className="admin-panel-container">
            <div className={`admin-sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
                <AdminSidePanel />
            </div>

            <div className="admin-main-content">
                <div className="admin-topbar">
                    <button
                        className="sidebar-toggle"
                        onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                    >
                        <i className={`bi bi-${sidebarCollapsed ? 'chevron-right' : 'chevron-left'}`}></i>
                    </button>
                    <div className="d-flex align-items-center justify-content-between flex-grow-1">
                        <h2 className="admin-brand mb-0">
                            <i className="bi bi-shield-check me-2"></i>
                            LocallyApp Admin
                        </h2>
                        <button
                            type="button"
                            className="btn btn-outline-light d-flex align-items-center gap-2"
                            onClick={handleLogout}
                        >
                            <i className="bi bi-box-arrow-right"></i>
                            <span>Cerrar sesión</span>
                        </button>
                    </div>
                </div>

                <div className="admin-content-area">
                    <Routes>
                        <Route path="" element={<Navigate to="/admin/dashboard" replace />} />
                        <Route path="dashboard" element={<AdminDashboard />} />
                        <Route path="usuarios" element={<AdminUsuarios />} />
                        <Route path="negocios" element={<AdminNegocios />} />
                        <Route path="entregas" element={<AdminEntregas />} />
                        <Route path="ia" element={<AdminIA />} />
                    </Routes>
                </div>
            </div>
        </div>
    );
}
