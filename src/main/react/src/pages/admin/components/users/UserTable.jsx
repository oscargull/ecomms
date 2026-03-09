// Componente de tabla para mostrar usuarios
export default function UserTable({ users, onEdit, onDelete }) {
    return (
        <div className="data-table-container">
            <table className="data-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Usuario</th>
                        <th>Nombre</th>
                        <th>Email</th>
                        <th>Roles</th>
                        <th>Premium</th>
                        <th>Estado</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    {users.map(user => (
                        <tr key={user.id ?? user.username}>
                            <td>#{user.id}</td>
                            <td><strong>{user.username}</strong></td>
                            <td>{user.nombre || '-'}</td>
                            <td>{user.email || '-'}</td>
                            <td>
                                {Array.isArray(user.roles) && user.roles.length > 0
                                    ? user.roles.map(role => {
                                        const label = typeof role === 'string'
                                            ? role
                                            : role?.name || role?.role || 'Rol';
                                        const roleKey = typeof role === 'string'
                                            ? `${user.id || user.username}-${role}`
                                            : `${user.id || user.username}-${role?.id || label}`;
                                        return (
                                            <span key={roleKey} className={`badge badge-${label.toLowerCase()}`}>
                                                {label}
                                            </span>
                                        );
                                    })
                                    : <span className="text-muted">-</span>}
                            </td>
                            <td>
                                {user.isPremium
                                    ? <span className="badge bg-warning text-dark">Amazin Plus</span>
                                    : <span className="text-muted small">No</span>}
                            </td>
                            <td>
                                <span className={`status-badge ${user.activo ? 'active' : 'inactive'}`}>
                                    {user.activo ? 'Activo' : 'Inactivo'}
                                </span>
                            </td>
                            <td>
                                <button
                                    className="btn-icon"
                                    onClick={() => onEdit(user)}
                                    title="Editar"
                                >
                                    <i className="bi bi-pencil"></i>
                                </button>
                                <button
                                    className="btn-icon text-danger"
                                    onClick={() => onDelete(user.id)}
                                    title="Eliminar"
                                >
                                    <i className="bi bi-trash"></i>
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

