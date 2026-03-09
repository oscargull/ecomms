// Vista de gestión de usuarios
import { useState, useEffect } from 'react';
import UserTable from './users/UserTable';
import UserFilters from './users/UserFilters';
import UserModal from './users/UserModal';
import { adminService } from '../../../services/api/adminService';

export default function AdminUsuarios() {
    const [users, setUsers] = useState([]);
    const [filters, setFilters] = useState({ role: 'ALL', status: 'ALL' });
    const [searchInput, setSearchInput] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [selectedUser, setSelectedUser] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    
    // Estado de paginación
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [totalPages, setTotalPages] = useState(1);
    const [totalItems, setTotalItems] = useState(0);

    // Debounce de búsqueda para no golpear la API en cada pulsación
    useEffect(() => {
        const handle = setTimeout(() => {
            setDebouncedSearch(searchInput);
        }, 300);
        return () => clearTimeout(handle);
    }, [searchInput]);

    useEffect(() => {
        // Resetear a la primera página cuando cambien los filtros o búsqueda
        setCurrentPage(1);
    }, [filters.role, filters.status, debouncedSearch]);

    useEffect(() => {
        fetchUsers();
    }, [filters.role, filters.status, debouncedSearch, currentPage, itemsPerPage]);

    const fetchUsers = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await adminService.getUsuarios({
                role: filters.role !== 'ALL' ? filters.role : undefined,
                status: filters.status !== 'ALL' ? filters.status : undefined,
                search: debouncedSearch || undefined,
                page: currentPage,
                size: itemsPerPage
            });

            // Manejar respuesta paginada
            if (data?.data && Array.isArray(data.data)) {
                // Respuesta paginada del backend
                const normalized = data.data.map((u) => ({
                    id: u.usuarioId ?? u.id ?? u.usuario_id ?? u.usuarioID,
                    username: u.username,
                    nombre: u.nombre,
                    email: u.email,
                    roles: u.roles || [],
                    activo: u.activo ?? true,
                    isPremium: u.isPremium ?? false
                }));
                setUsers(normalized);
                setTotalPages(data.totalPages || 1);
                setTotalItems(data.totalItems || 0);
            } else if (Array.isArray(data)) {
                // Fallback: respuesta sin paginación (compatibilidad hacia atrás)
                const normalized = data.map((u) => ({
                    id: u.usuarioId ?? u.id ?? u.usuario_id ?? u.usuarioID,
                    username: u.username,
                    nombre: u.nombre,
                    email: u.email,
                    roles: u.roles || [],
                    activo: u.activo ?? true,
                    isPremium: u.isPremium ?? false
                }));
                setUsers(normalized);
                setTotalPages(1);
                setTotalItems(data.length || 0);
            } else {
                setUsers([]);
                setTotalPages(1);
                setTotalItems(0);
            }
        } catch (e) {
            console.error('Error cargando usuarios admin', e);
            setError('No se pudieron cargar los usuarios.');
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (next) => {
        // Comentario en español: separamos la búsqueda para poder aplicar debounce limpio.
        if (next.search !== undefined) {
            setSearchInput(next.search);
        }
        setFilters((prev) => ({
            ...prev,
            role: next.role ?? prev.role,
            status: next.status ?? prev.status
        }));
    };

    const handleOpenNew = () => {
        setSelectedUser(null);
        setShowModal(true);
    };

    const handleSaveUser = async (formData) => {
        const payload = {
            username: formData.username,
            nombre: formData.nombre,
            email: formData.email,
            password: formData.password,
            roles: formData.roles || [],
            activo: formData.activo,
            isPremium: formData.isPremium
        };

        if (formData.id) {
            await adminService.updateUsuario(formData.id, payload);
        } else {
            await adminService.createUsuario(payload);
        }

        await fetchUsers();
    };

    const handleDeleteUser = async (id) => {
        if (!window.confirm('¿Seguro que quieres eliminar este usuario y sus perfiles relacionados? (clientes, proveedores, pedidos, etc.)')) {
            return;
        }
        await adminService.deleteUsuario(id);
        await fetchUsers();
    };

    return (
        <div className="admin-view">
            <div className="view-header">
                <div>
                    <h1>Gestión de Usuarios</h1>
                    <p className="text-muted">Administra clientes, vendedores y proveedores</p>
                </div>
                <button className="btn btn-primary" onClick={handleOpenNew}>
                    <i className="bi bi-person-plus me-2"></i>
                    Nuevo Usuario
                </button>
            </div>

            {error && (
                <div className="alert alert-danger my-3" role="alert">
                    {error}
                </div>
            )}

            <UserFilters
                filters={{ role: filters.role, status: filters.status, search: searchInput }}
                onFilterChange={handleFilterChange}
            />

            {loading ? (
                <p className="text-muted mt-3">Cargando usuarios…</p>
            ) : (
                <>
                    <UserTable
                        users={users}
                        onEdit={(user) => { setSelectedUser(user); setShowModal(true); }}
                        onDelete={handleDeleteUser}
                    />

                    {/* Controles de paginación */}
                    {totalPages > 1 && (
                        <nav aria-label="Paginación de usuarios" className="mt-4">
                            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
                                <div className="d-flex align-items-center gap-2">
                                    <label htmlFor="itemsPerPage" className="form-label mb-0 small text-muted">
                                        Elementos por página:
                                    </label>
                                    <select
                                        id="itemsPerPage"
                                        className="form-select form-select-sm"
                                        style={{ width: 'auto' }}
                                        value={itemsPerPage}
                                        onChange={(e) => {
                                            setItemsPerPage(Number.parseInt(e.target.value, 10));
                                            setCurrentPage(1); // Resetear a la primera página al cambiar el tamaño
                                        }}
                                    >
                                        <option value="10">10</option>
                                        <option value="20">20</option>
                                        <option value="50">50</option>
                                        <option value="100">100</option>
                                    </select>
                                </div>

                                <div className="d-flex align-items-center gap-2">
                                    <span className="text-muted small">
                                        Mostrando {users.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0} -{' '}
                                        {Math.min(currentPage * itemsPerPage, totalItems)} de {totalItems} usuarios
                                    </span>
                                </div>

                                <ul className="pagination mb-0">
                                    <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                                        <button
                                            className="page-link"
                                            onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                                            disabled={currentPage === 1}
                                            aria-label="Página anterior"
                                        >
                                            <i className="bi bi-chevron-left"></i>
                                        </button>
                                    </li>

                                    {/* Mostrar números de página */}
                                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                        let pageNum;
                                        if (totalPages <= 5) {
                                            pageNum = i + 1;
                                        } else if (currentPage <= 3) {
                                            pageNum = i + 1;
                                        } else if (currentPage >= totalPages - 2) {
                                            pageNum = totalPages - 4 + i;
                                        } else {
                                            pageNum = currentPage - 2 + i;
                                        }

                                        return (
                                            <li
                                                key={pageNum}
                                                className={`page-item ${currentPage === pageNum ? 'active' : ''}`}
                                            >
                                                <button
                                                    className="page-link"
                                                    onClick={() => setCurrentPage(pageNum)}
                                                >
                                                    {pageNum}
                                                </button>
                                            </li>
                                        );
                                    })}

                                    <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                                        <button
                                            className="page-link"
                                            onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                                            disabled={currentPage === totalPages}
                                            aria-label="Página siguiente"
                                        >
                                            <i className="bi bi-chevron-right"></i>
                                        </button>
                                    </li>
                                </ul>
                            </div>
                        </nav>
                    )}
                </>
            )}

            {showModal && (
                <UserModal
                    user={selectedUser}
                    onClose={() => { setShowModal(false); setSelectedUser(null); }}
                    onSave={handleSaveUser}
                />
            )}
        </div>
    );
}

