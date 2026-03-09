import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { apiClient } from '../../services/api/baseApi';
import { useAuth } from '../../context/AuthContext';
import './Auth.css';

function Setup() {
    const { negocioId } = useParams();
    const [negocioData, setNegocioData] = useState(null);
    const [registerData, setRegisterData] = useState({ 
        username: '', 
        password: '', 
        confirmPassword: '',
        nombre: '',
        email: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [loadingNegocio, setLoadingNegocio] = useState(true);
    const { login } = useAuth();
    const navigate = useNavigate();

    // Cargar datos del negocio al montar el componente
    useEffect(() => {
        const fetchNegocioData = async () => {
            try {
                setLoadingNegocio(true);
                setError('');
                const response = await apiClient.get(`/setup/${negocioId}`);
                setNegocioData(response);
                
                // Pre-llenar email si está disponible
                if (response.email) {
                    setRegisterData(prev => ({ ...prev, email: response.email }));
                }
            } catch (e) {
                console.error('Error fetching negocio:', e);
                const errorMessage = e.response?.data?.error || e.message || 'Error desconocido';
                setError(`No se pudo cargar la información del negocio: ${errorMessage}`);
            } finally {
                setLoadingNegocio(false);
            }
        };

        if (negocioId) {
            fetchNegocioData();
        } else {
            setError('ID de negocio no válido');
            setLoadingNegocio(false);
        }
    }, [negocioId]);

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
            // Llamar al endpoint de setup que crea el usuario y lo asocia al negocio
            const response = await apiClient.post(`/setup/${negocioId}`, {
                username: registerData.username,
                password: registerData.password,
                nombre: registerData.nombre,
                email: registerData.email,
                roles: ['VENDEDOR'] // Siempre VENDEDOR para setup de negocio
            });
            
            console.log('Setup success:', response);
            
            // Auto-login después del registro
            const loginResult = await login(registerData.username, registerData.password);
            
            if (loginResult.success) {
                // Redirigir al dashboard de vendedor
                navigate('/vendedor/mi-tienda');
            } else {
                setError('Cuenta configurada exitosamente pero error al iniciar sesión. Por favor, inicia sesión manualmente.');
            }
        } catch (e) {
            console.error('Setup error: ', e);
            const errorMessage = e.response?.data?.error || e.message || 'Error al configurar la cuenta';
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    if (loadingNegocio) {
        return (
            <div className="auth-container">
                <div className="auth-card">
                    <div className="text-center">
                        <div className="spinner-border text-primary" role="status">
                            <span className="visually-hidden">Cargando...</span>
                        </div>
                        <p className="mt-3">Cargando información del negocio...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (!negocioData) {
        return (
            <div className="auth-container">
                <div className="auth-card">
                    <div className="alert alert-danger" role="alert">
                        {error || 'No se pudo cargar la información del negocio.'}
                    </div>
                    <Link to="/login" className="btn btn-primary w-100 mt-3">
                        Volver al inicio de sesión
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h2>Configurar cuenta para {negocioData.nombre}</h2>
                <p className="subtitle">Crea tu cuenta de vendedor para gestionar tu negocio</p>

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
                            placeholder={negocioData.email || "Opcional"}
                            disabled={loading || Boolean(negocioData.email)}
                            readOnly={Boolean(negocioData.email)}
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
                                Configurando cuenta...
                            </>
                        ) : (
                            'Configurar cuenta'
                        )}
                    </button>

                    <div className="auth-link mt-3">
                        <p className="mb-0">
                            ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
                        </p>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default Setup;

