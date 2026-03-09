import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Auth.css';

function Login() {
    const [loginData, setLoginData] = useState({ username: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const result = await login(loginData.username, loginData.password);
            
            if (result.success) {
                // Redirigir según el rol del usuario
                if (result.user?.roles) {
                    const roles = result.user.roles.map(r => r.name || r);
                    if (roles.includes('ADMIN')) {
                        navigate('/home');
                    } else if (roles.includes('VENDEDOR')) {
                        navigate('/vendedor/mi-tienda');
                    } else if (roles.includes('CLIENTE')) {
                        navigate('/home');
                    } else {
                        navigate('/dashboard');
                    }
                } else {
                    navigate('/home');
                }
            } else {
                setError(result.error || 'Error al iniciar sesión');
            }
        } catch (e) {
            console.error('Error: ', e);
            setError(e.message || 'Error al iniciar sesión');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h2>Iniciar Sesión</h2>
                <p className="subtitle">Accede a tu cuenta de Amazin</p>

                <form className="auth-form" onSubmit={handleSubmit}>
                    {error && (
                        <div className="alert alert-danger" role="alert">
                            {error}
                        </div>
                    )}

                    <div className="mb-3">
                        <label htmlFor="username" className="form-label">
                            Nombre de usuario o Email
                        </label>
                        <input
                            type="text"
                            className="form-control"
                            id="username"
                            name="username"
                            value={loginData.username}
                            onChange={(e) => setLoginData({ ...loginData, username: e.target.value })}
                            placeholder="Ingresa tu nombre de usuario o email"
                            required
                            disabled={loading}
                        />
                    </div>

                    <div className="mb-3">
                        <label htmlFor="password" className="form-label">
                            Contraseña
                        </label>
                        <input
                            type="password"
                            className="form-control"
                            id="password"
                            name="password"
                            value={loginData.password}
                            onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                            placeholder="Ingresa tu contraseña"
                            required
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
                                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                Iniciando sesión...
                            </>
                        ) : (
                            'Iniciar Sesión'
                        )}
                    </button>

                    <div className="auth-link">
                        <p className="mb-2">
                            ¿No tienes cuenta? <Link to="/register">Regístrate aquí</Link>
                        </p>
                        <p className="mb-0">
                            <Link to="#" className="text-muted">¿Olvidaste tu contraseña?</Link>
                        </p>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default Login;

