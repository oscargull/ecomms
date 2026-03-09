import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { apiClient } from '../../services/api/baseApi';
import { useAuth } from '../../context/AuthContext';
import './Auth.css';

function Register() {
    const [registerData, setRegisterData] = useState({ 
        username: '', 
        password: '', 
        confirmPassword: '',
        nombre: '',
        email: '',
        role: 'cliente'
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (registerData.password !== registerData.confirmPassword) {
            setError('Las contraseñas no coinciden');
            return;
        }

        if (registerData.password.length < 6) {
            setError('La contraseña debe tener al menos 6 caracteres');
            return;
        }

        if (registerData.username.length < 5) {
            setError('El nombre de usuario debe tener al menos 5 caracteres');
            return;
        }

        setLoading(true);

        try {
            // Construir array de roles: siempre incluir USER, más el rol seleccionado
            const roles = ['USER', registerData.role.toUpperCase()];
            
            const data = await apiClient.post('/register', {
                username: registerData.username,
                password: registerData.password,
                nombre: registerData.nombre,
                email: registerData.email,
                roles: roles
            });
            
            console.log('Registration success:', data);
            
            // Auto-login después del registro
            const loginResult = await login(registerData.username, registerData.password);
            
            if (loginResult.success) {
                // Redirigir a home (siempre cliente)
                navigate('/home');
            } else {
                setError('Registro exitoso pero error al iniciar sesión. Por favor, inicia sesión manualmente.');
            }
        } catch (e) {
            console.error('Registration error: ', e);
            setError(e.message || 'Error al registrarse');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h2>Crear cuenta de cliente</h2>
                <p className="subtitle">Comienza a comprar</p>

                <form className="auth-form" onSubmit={handleSubmit}>
                    {error && (
                        <div className="alert alert-danger" role="alert">
                            {error}
                        </div>
                    )}

                    <div className="mb-3">
                        <label htmlFor="username" className="form-label">
                            Nombre de usuario <span className="text-danger">*</span>
                        </label>
                        <input
                            type="text"
                            className="form-control"
                            id="username"
                            name="username"
                            value={registerData.username}
                            onChange={(e) => setRegisterData({...registerData, username: e.target.value})}
                            placeholder="Mínimo 5 caracteres"
                            required
                            minLength={5}
                            maxLength={20}
                            disabled={loading}
                        />
                    </div>

                    <div className="mb-3">
                        <label htmlFor="nombre" className="form-label">
                            Nombre completo
                        </label>
                        <input
                            type="text"
                            className="form-control"
                            id="nombre"
                            name="nombre"
                            value={registerData.nombre}
                            onChange={(e) => setRegisterData({...registerData, nombre: e.target.value})}
                            placeholder="Opcional"
                            disabled={loading}
                        />
                    </div>

                    <div className="mb-3">
                        <label htmlFor="email" className="form-label">
                            Email
                        </label>
                        <input
                            type="email"
                            className="form-control"
                            id="email"
                            name="email"
                            value={registerData.email}
                            onChange={(e) => setRegisterData({...registerData, email: e.target.value})}
                            placeholder="Opcional"
                            disabled={loading}
                        />
                    </div>

                    <div className="mb-3">
                        <label htmlFor="password" className="form-label">
                            Contraseña <span className="text-danger">*</span>
                        </label>
                        <input
                            type="password"
                            className="form-control"
                            id="password"
                            name="password"
                            value={registerData.password}
                            onChange={(e) => setRegisterData({...registerData, password: e.target.value})}
                            placeholder="Mínimo 6 caracteres"
                            required
                            minLength={6}
                            disabled={loading}
                        />
                    </div>

                    <div className="mb-3">
                        <label htmlFor="confirmPassword" className="form-label">
                            Confirmar contraseña <span className="text-danger">*</span>
                        </label>
                        <input
                            type="password"
                            className="form-control"
                            id="confirmPassword"
                            name="confirmPassword"
                            value={registerData.confirmPassword}
                            onChange={(e) => setRegisterData({...registerData, confirmPassword: e.target.value})}
                            placeholder="Confirma tu contraseña"
                            required
                            minLength={6}
                            disabled={loading}
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary w-100"
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                Registrando...
                            </>
                        ) : (
                            'Registrarse'
                        )}
                    </button>

                    <div className="auth-link">
                        <p className="mb-2">
                            ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
                        </p>
                        <p className="mb-0">
                            <Link to="/register-tienda" className="text-primary">
                                ¿Tienes una tienda? Regístrala aquí
                            </Link>
                        </p>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default Register;

