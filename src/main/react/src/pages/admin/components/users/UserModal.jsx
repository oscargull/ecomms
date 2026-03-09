// Componente modal para crear/editar usuarios
import { useState, useEffect } from 'react';
import Modal from '../../../../components/ui/Modal';

export default function UserModal({ user, onClose, onSave }) {
    const [formData, setFormData] = useState({
        username: '',
        nombre: '',
        email: '',
        password: '',
        roles: [],
        activo: true,
        isPremium: false
    });
    const isEditing = Boolean(user);
    const isVendedor = Array.isArray(formData.roles) && formData.roles.includes('VENDEDOR');

    useEffect(() => {
        if (user) {
            // Comentario en español: normalizamos los campos que nos interesan para evitar props extra del backend.
            setFormData({
                id: user.id,
                username: user.username || '',
                nombre: user.nombre || '',
                email: user.email || '',
                password: '',
                roles: user.roles || [],
                activo: user.activo ?? true,
                isPremium: user.isPremium ?? false
            });
        }
    }, [user]);

    useEffect(() => {
        if (!isEditing && isVendedor && formData.activo !== false) {
            // Comentario en español: los vendedores nuevos quedan inactivos hasta que completen su setup.
            setFormData((prev) => ({ ...prev, activo: false }));
        }
    }, [isEditing, isVendedor, formData.activo]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        // TODO: Llamada a la API
        await onSave(formData);
        onClose();
    };

    return (
        <Modal isOpen={true} handleClose={onClose}>
            <div className="modal-header mb-3">
                <h4>{user ? 'Editar Usuario' : 'Nuevo Usuario'}</h4>
            </div>

            <form onSubmit={handleSubmit}>
                <div className="form-group mb-3">
                    <label className="form-label">Username *</label>
                    <input
                        type="text"
                        value={formData.username}
                        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                        className="form-control"
                        required
                    />
                </div>

                <div className="form-group mb-3">
                    <label className="form-label">Nombre</label>
                    <input
                        type="text"
                        value={formData.nombre}
                        onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                        className="form-control"
                    />
                </div>

                <div className="form-group mb-3">
                    <label className="form-label">Email</label>
                    <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="form-control"
                    />
                </div>

                {!user && (
                    <div className="form-group mb-3">
                        <label className="form-label">Password *</label>
                        <input
                            type="password"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            className="form-control"
                            required
                        />
                    </div>
                )}

                <div className="form-group mb-3">
                    <label className="form-label">Roles</label>
                    <div className="checkbox-group">
                        {['CLIENTE', 'VENDEDOR', 'PROVEEDOR', 'ADMIN'].map(role => (
                            <label key={role} className="checkbox-label">
                                <input
                                    type="checkbox"
                                    checked={formData.roles?.includes(role)}
                                    onChange={(e) => {
                                        const roles = e.target.checked
                                            ? [...(formData.roles || []), role]
                                            : formData.roles.filter(r => r !== role);
                                        setFormData({ ...formData, roles });
                                    }}
                                />
                                {role}
                            </label>
                        ))}
                    </div>
                </div>

                <div className="form-group mb-3">
                    <label className="checkbox-label">
                        <input
                            type="checkbox"
                            checked={formData.isPremium}
                            onChange={(e) => setFormData({ ...formData, isPremium: e.target.checked })}
                        />
                        Usuario Premium (Amazin Plus)
                    </label>
                </div>

                <div className="form-group mb-3">
                    <label className="checkbox-label">
                        <input
                            type="checkbox"
                            checked={formData.activo}
                            onChange={(e) => setFormData({ ...formData, activo: e.target.checked })}
                            disabled={!isEditing && isVendedor}
                        />
                        Usuario Activo
                    </label>
                    {!isEditing && isVendedor && (
                        <small className="text-muted d-block">
                            Los vendedores permanecen inactivos hasta que la tienda finalice su configuración.
                        </small>
                    )}
                </div>

                <div className="d-flex gap-2 justify-content-end">
                    <button type="button" className="btn btn-secondary" onClick={onClose}>
                        Cancelar
                    </button>
                    <button type="submit" className="btn btn-primary">
                        {user ? 'Guardar Cambios' : 'Crear Usuario'}
                    </button>
                </div>
            </form>
        </Modal>
    );
}

