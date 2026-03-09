import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../../services/api/baseApi';
import MapPicker from '../../components/features/map/MapPicker';
import './Auth.css';

// Helper function to map OSM tags to Negocio tipo
function mapOSMTagsToTipo(tags) {
  if (tags.shop) {
    const shopType = tags.shop.toLowerCase();
    if (shopType.includes('supermarket')) return 'shop_supermarket';
    if (shopType.includes('convenience')) return 'shop_convenience';
    if (shopType.includes('bakery')) return 'shop_bakery';
    if (shopType.includes('butcher')) return 'shop_butcher';
    if (shopType.includes('seafood')) return 'shop_seafood';
    if (shopType.includes('greengrocer')) return 'shop_greengrocer';
    if (shopType.includes('alcohol')) return 'shop_alcohol';
    if (shopType.includes('department')) return 'shop_department_store';
    return 'shop_convenience';
  }
  if (tags.amenity) {
    const amenity = tags.amenity.toLowerCase();
    if (amenity === 'restaurant') return 'amenity_restaurant';
    if (amenity === 'cafe') return 'amenity_cafe';
    if (amenity === 'bar') return 'amenity_bar';
    if (amenity === 'pub') return 'amenity_pub';
    if (amenity === 'fast_food') return 'amenity_fast_food';
    if (amenity === 'biergarten') return 'amenity_biergarten';
    if (amenity === 'food_court') return 'amenity_food_court';
    if (amenity === 'pharmacy') return 'amenity_pharmacy';
    if (amenity === 'bank') return 'amenity_bank';
    if (amenity === 'atm') return 'amenity_atm';
    if (amenity === 'post_office') return 'amenity_post_office';
    if (amenity === 'hospital') return 'amenity_hospital';
    if (amenity === 'clinic') return 'amenity_clinic';
  }
  if (tags.tourism) {
    const tourism = tags.tourism.toLowerCase();
    if (tourism === 'hotel') return 'tourism_hotel';
    if (tourism === 'hostel') return 'tourism_hostel';
    if (tourism === 'guest_house') return 'tourism_guest_house';
    if (tourism === 'motel') return 'tourism_motel';
  }
  if (tags.office) {
    return 'office_company';
  }
  return 'other';
}

// Helper function to extract address from OSM tags
function extractAddress(tags) {
  const parts = [];
  if (tags['addr:street']) {
    parts.push(tags['addr:street']);
    if (tags['addr:housenumber']) {
      parts[parts.length - 1] += ' ' + tags['addr:housenumber'];
    }
  }
  if (tags['addr:city']) parts.push(tags['addr:city']);
  if (tags['addr:postcode']) parts.push(tags['addr:postcode']);
  return parts.join(', ') || undefined;
}

// TipoNegocio options
const TIPO_NEGOCIO_OPTIONS = [
    { value: 'amenity_restaurant', label: 'Restaurante' },
    { value: 'amenity_cafe', label: 'Cafetería' },
    { value: 'amenity_bar', label: 'Bar' },
    { value: 'amenity_pub', label: 'Pub' },
    { value: 'amenity_fast_food', label: 'Comida Rápida' },
    { value: 'shop_supermarket', label: 'Supermercado' },
    { value: 'shop_convenience', label: 'Tienda de Conveniencia' },
    { value: 'shop_bakery', label: 'Panadería' },
    { value: 'shop_butcher', label: 'Carnicería' },
    { value: 'shop_seafood', label: 'Pescadería' },
    { value: 'shop_greengrocer', label: 'Verdulería' },
    { value: 'amenity_pharmacy', label: 'Farmacia' },
    { value: 'amenity_bank', label: 'Banco' },
    { value: 'tourism_hotel', label: 'Hotel' },
    { value: 'office_company', label: 'Oficina' },
    { value: 'other', label: 'Otro' }
];

// PrecioNivel options
const PRECIO_NIVEL_OPTIONS = [
    { value: 'ECONOMICO', label: 'Económico' },
    { value: 'MODERADO', label: 'Moderado' },
    { value: 'CARO', label: 'Caro' },
    { value: 'MUY_CARO', label: 'Muy Caro' }
];

function RegisterTienda() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        nombre: '',
        tipo: 'other',
        telefono: '',
        email: '',
        sitioWeb: '',
        horario: '',
        precioNivel: '',
        latitud: '',
        longitud: '',
        direccion: '',
        ciudad: '',
        codigoPostal: '',
        pais: 'España'
    });
    
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showMapPicker, setShowMapPicker] = useState(false);

    // Obtener ubicación del usuario para centrar el mapa
    const [mapCenter, setMapCenter] = useState([41.506, -5.74]); // Default: España

    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setMapCenter([position.coords.latitude, position.coords.longitude]);
                },
                () => {
                    // Usar default si falla
                }
            );
        }
    }, []);

   

    const handleMapSelect = (location) => {
        console.log('handleMapSelect location:', location);
        
        // Si se seleccionó un negocio del mapa, auto-completar todos los campos excepto tipo y precioNivel
        if (location.negocio) {
            const negocio = location.negocio;
            
            setFormData(prev => ({
                ...prev,
                // Auto-completar campos de Información Básica (excepto tipo y precioNivel)
                nombre: negocio.nombre || prev.nombre,
                telefono: negocio.telefono || prev.telefono,
                email: negocio.email || prev.email,
                sitioWeb: negocio.sitioWeb || prev.sitioWeb,
                horario: negocio.horario || prev.horario,
                // Auto-completar campos de Ubicación
                latitud: location.lat?.toString() || prev.latitud,
                longitud: location.lng?.toString() || prev.longitud,
                direccion: location.direccionCompleta || location.address || negocio.direccion || negocio.localizacion?.direccionCompleta || negocio.localizacion?.direccion || prev.direccion,
                ciudad: location.ciudad || negocio.ciudad || negocio.localizacion?.ciudad || prev.ciudad,
                codigoPostal: location.codigoPostal || negocio.codigoPostal || negocio.localizacion?.codigoPostal || prev.codigoPostal,
                pais: location.pais || negocio.pais || negocio.localizacion?.pais || prev.pais || 'España'
            }));
        } else if (location.poiDetails && location.poiDetails.tags) {
            // Si hay datos de POI (OpenStreetMap), usar esos datos que son más ricos
            const tags = location.poiDetails.tags;
            
            setFormData(prev => ({
                ...prev,
                // Auto-completar campos de Información Básica desde POI tags (excepto tipo y precioNivel)
                nombre: tags.name || location.name || prev.nombre,
                telefono: tags.phone || tags['contact:phone'] || prev.telefono,
                email: tags.email || tags['contact:email'] || prev.email,
                sitioWeb: tags.website || tags['contact:website'] || prev.sitioWeb,
                horario: tags.opening_hours || prev.horario,
                // Auto-completar campos de Ubicación desde POI tags
                latitud: location.lat?.toString() || prev.latitud,
                longitud: location.lng?.toString() || prev.longitud,
                direccion: extractAddress(tags) || location.direccionCompleta || location.address || prev.direccion,
                ciudad: tags['addr:city'] || location.ciudad || prev.ciudad,
                codigoPostal: tags['addr:postcode'] || location.codigoPostal || prev.codigoPostal,
                pais: tags['addr:country'] || location.pais || prev.pais || 'España'
            }));
        } else {
            // Si solo se seleccionó una ubicación (sin negocio ni POI), actualizar campos de ubicación y nombre si está disponible
            setFormData(prev => ({
                ...prev,
                nombre: location.name || prev.nombre,
                latitud: location.lat?.toString() || prev.latitud,
                longitud: location.lng?.toString() || prev.longitud,
                direccion: location.direccionCompleta || location.address || prev.direccion,
                ciudad: location.ciudad || prev.ciudad,
                codigoPostal: location.codigoPostal || prev.codigoPostal,
                pais: location.pais || prev.pais || 'España'
            }));
        }
        
        setShowMapPicker(false);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // Validaciones
        if (!formData.nombre.trim()) {
            setError('El nombre del negocio es requerido');
            return;
        }

        if (!formData.email.trim()) {
            setError('El email es requerido');
            return;
        }

        if (!formData.latitud || !formData.longitud) {
            setError('Debes seleccionar una ubicación en el mapa');
            return;
        }

        setLoading(true);

        try {
            const negocioData = {
                nombre: formData.nombre.trim(),
                tipo: formData.tipo,
                latitud: parseFloat(formData.latitud),
                longitud: parseFloat(formData.longitud),
                direccion: formData.direccion || undefined,
                ciudad: formData.ciudad || undefined,
                codigoPostal: formData.codigoPostal || undefined,
                pais: formData.pais || 'España',
                telefono: formData.telefono || undefined,
                email: formData.email.trim(),
                sitioWeb: formData.sitioWeb || undefined,
                horario: formData.horario || undefined,
                precioNivel: formData.precioNivel || undefined,
                fuente: 'USUARIO',
                activo: false,
                verificado: false
            };

            const createdNegocio = await apiClient.post('/negocios/register-poi', negocioData);
            
            console.log('Negocio registrado:', createdNegocio);
            
            // Mostrar mensaje de éxito y redirigir a login
            setError('');
            alert('¡Tu solicitud de negocio ha sido registrada! Será revisada por un administrador. Recibirás un email con tus credenciales cuando sea aprobada.');
            navigate('/login');
        } catch (e) {
            console.error('Error registrando negocio:', e);
            setError(e.message || 'Error al registrar el negocio');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card register-tienda-container">
                <h2>Registrar Mi Tienda</h2>
                <p className="subtitle">Completa la información de tu negocio</p>

                <form className="auth-form register-tienda-form" onSubmit={handleSubmit}>
                    {error && (
                        <div className="alert alert-danger" role="alert">
                            {error}
                        </div>
                    )}

                    {/* Sección: Información Básica */}
                    <div className="form-section">
                        <h5>Información Básica</h5>
                        <div className="form-row">
                            <div className="mb-3">
                                <label htmlFor="nombre" className="form-label">
                                    Nombre del Negocio <span className="text-danger">*</span>
                                </label>
                                <input
                                    type="text"
                                    className="form-control"
                                    id="nombre"
                                    name="nombre"
                                    value={formData.nombre}
                                    onChange={handleInputChange}
                                    placeholder="Ej: Mi Tienda"
                                    required
                                    disabled={loading}
                                />
                            </div>

                            <div className="mb-3">
                                <label htmlFor="tipo" className="form-label">
                                    Tipo de Negocio <span className="text-danger">*</span>
                                </label>
                                <select
                                    className="form-control"
                                    id="tipo"
                                    name="tipo"
                                    value={formData.tipo}
                                    onChange={handleInputChange}
                                    required
                                    disabled={loading}
                                >
                                    {TIPO_NEGOCIO_OPTIONS.map(option => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="mb-3">
                                <label htmlFor="telefono" className="form-label">
                                    Teléfono
                                </label>
                                <input
                                    type="tel"
                                    className="form-control"
                                    id="telefono"
                                    name="telefono"
                                    value={formData.telefono}
                                    onChange={handleInputChange}
                                    placeholder="Ej: +34 900 000 000"
                                    disabled={loading}
                                />
                            </div>

                            <div className="mb-3">
                                <label htmlFor="email" className="form-label">
                                    Email <span className="text-danger">*</span>
                                </label>
                                <input
                                    type="email"
                                    className="form-control"
                                    id="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    placeholder="Ej: contacto@mitienda.com"
                                    required
                                    disabled={loading}
                                />
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="mb-3">
                                <label htmlFor="sitioWeb" className="form-label">
                                    Sitio Web
                                </label>
                                <input
                                    type="url"
                                    className="form-control"
                                    id="sitioWeb"
                                    name="sitioWeb"
                                    value={formData.sitioWeb}
                                    onChange={handleInputChange}
                                    placeholder="Ej: https://www.mitienda.com"
                                    disabled={loading}
                                />
                            </div>

                            <div className="mb-3">
                                <label htmlFor="horario" className="form-label">
                                    Horario
                                </label>
                                <input
                                    type="text"
                                    className="form-control"
                                    id="horario"
                                    name="horario"
                                    value={formData.horario}
                                    onChange={handleInputChange}
                                    placeholder="Ej: L-V 9:00-20:00"
                                    disabled={loading}
                                />
                            </div>
                        </div>

                        <div className="mb-3">
                            <label htmlFor="precioNivel" className="form-label">
                                Nivel de Precio
                            </label>
                            <select
                                className="form-control"
                                id="precioNivel"
                                name="precioNivel"
                                value={formData.precioNivel}
                                onChange={handleInputChange}
                                disabled={loading}
                            >
                                <option value="">Seleccionar...</option>
                                {PRECIO_NIVEL_OPTIONS.map(option => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Sección: Ubicación */}
                    <div className="form-section">
                        <h5>Ubicación</h5>
                        <div className="mb-3">
                            <label className="form-label">Ubicación en el Mapa <span className="text-danger">*</span></label>
                            <button
                                type="button"
                                className="btn btn-outline-primary map-picker-trigger"
                                onClick={() => setShowMapPicker(true)}
                                disabled={loading}
                            >
                                <i className="bi bi-geo-alt me-2"></i>
                                {formData.latitud && formData.longitud 
                                    ? 'Cambiar Ubicación' 
                                    : 'Seleccionar Ubicación en el Mapa'}
                            </button>
                            {formData.latitud && formData.longitud && (
                                <div className="mt-2 small text-muted">
                                    <strong>Coordenadas:</strong> {formData.latitud}, {formData.longitud}
                                    {formData.direccion && (
                                        <div><strong>Dirección:</strong> {formData.direccion}</div>
                                    )}
                                </div>
                            )}
                        </div>

                        <div className="form-row">
                            <div className="mb-3">
                                <label htmlFor="direccion" className="form-label">
                                    Dirección
                                </label>
                                <input
                                    type="text"
                                    className="form-control"
                                    id="direccion"
                                    name="direccion"
                                    value={formData.direccion}
                                    onChange={handleInputChange}
                                    placeholder="Dirección completa"
                                    disabled={loading}
                                />
                            </div>

                            <div className="mb-3">
                                <label htmlFor="ciudad" className="form-label">
                                    Ciudad
                                </label>
                                <input
                                    type="text"
                                    className="form-control"
                                    id="ciudad"
                                    name="ciudad"
                                    value={formData.ciudad}
                                    onChange={handleInputChange}
                                    placeholder="Ciudad"
                                    disabled={loading}
                                />
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="mb-3">
                                <label htmlFor="codigoPostal" className="form-label">
                                    Código Postal
                                </label>
                                <input
                                    type="text"
                                    className="form-control"
                                    id="codigoPostal"
                                    name="codigoPostal"
                                    value={formData.codigoPostal}
                                    onChange={handleInputChange}
                                    placeholder="Código postal"
                                    disabled={loading}
                                />
                            </div>

                            <div className="mb-3">
                                <label htmlFor="pais" className="form-label">
                                    País
                                </label>
                                <input
                                    type="text"
                                    className="form-control"
                                    id="pais"
                                    name="pais"
                                    value={formData.pais}
                                    onChange={handleInputChange}
                                    placeholder="País"
                                    disabled={loading}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="d-flex gap-2 mt-4">
                        <button
                            type="button"
                            className="btn btn-outline-secondary"
                            onClick={() => navigate(-1)}
                            disabled={loading}
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            className="btn btn-primary flex-grow-1"
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                    Registrando...
                                </>
                            ) : (
                                'Registrar Tienda'
                            )}
                        </button>
                    </div>
                </form>
            </div>

            {/* MapPicker Modal */}
            <MapPicker
                isOpen={showMapPicker}
                onClose={() => setShowMapPicker(false)}
                onSelect={handleMapSelect}
                title="Seleccionar Ubicación del Negocio"
                initialCenter={mapCenter}
            />
        </div>
    );
}

export default RegisterTienda;

