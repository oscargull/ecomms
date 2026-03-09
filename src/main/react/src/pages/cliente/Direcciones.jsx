import { useState, useEffect } from 'react';
import { useCliente } from '../../context/ClienteContext';
import { clienteService } from '../../services/api/clienteService';
import MapPicker from '../../components/features/map/MapPicker';
import DashboardLayout from '../../components/layout/DashboardLayout';
import './Direcciones.css';

export default function Direcciones() {
  const { myCliente, loadMyCliente, clienteId } = useCliente();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [showMapPicker, setShowMapPicker] = useState(false);
  const [requestingLocation, setRequestingLocation] = useState(false);

  // Get current location from cliente
  const currentLocation = myCliente?.latitud && myCliente?.longitud 
    ? { lat: myCliente.latitud, lng: myCliente.longitud }
    : null;

  // Reverse geocode using Nominatim to get full address and details
  const reverseGeocode = async (lat, lng) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
        {
          headers: {
            'User-Agent': 'LocallyApp/1.0' // Required by Nominatim usage policy
          }
        }
      );
      const data = await response.json();
      
      console.log('Direcciones - Nominatim response:', data);
      
      if (data && data.address) {
        const addr = data.address;
        
        // Extract individual fields
        const ciudad = addr.city || addr.town || addr.village || addr.municipality || null;
        const codigoPostal = addr.postcode || null;
        const pais = addr.country || null;
        
        // Build full address string from Nominatim response
        const addressParts = [];
        
        // Street address
        if (addr.road) {
          let street = addr.road;
          if (addr.house_number) {
            street += ` ${addr.house_number}`;
          }
          addressParts.push(street);
        }
        
        // City/town/village
        if (ciudad) {
          addressParts.push(ciudad);
        }
        
        // Postal code
        if (codigoPostal) {
          addressParts.push(codigoPostal);
        }
        
        // Country
        if (pais) {
          addressParts.push(pais);
        }
        
        const fullAddress = addressParts.join(', ') || data.display_name || undefined;
        
        console.log('Direcciones - Extracted address data:', {
          fullAddress,
          ciudad,
          codigoPostal,
          pais
        });
        
        return {
          direccionCompleta: fullAddress,
          ciudad: ciudad,
          codigoPostal: codigoPostal,
          pais: pais
        };
      }
      
      // Fallback to display_name if no address structure
      const displayName = data.display_name || undefined;
      return {
        direccionCompleta: displayName,
        ciudad: null,
        codigoPostal: null,
        pais: null
      };
    } catch (error) {
      console.error('Error reverse geocoding:', error);
      return {
        direccionCompleta: undefined,
        ciudad: null,
        codigoPostal: null,
        pais: null
      };
    }
  };

  const requestBrowserLocation = () => {
    if (!navigator.geolocation) {
      setError('Tu navegador no soporta geolocalización');
      return;
    }

    setRequestingLocation(true);
    setError(null);
    setSuccess(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          
          // Get full address and details from Nominatim
          const addressData = await reverseGeocode(latitude, longitude);
          
          if (clienteId) {
            await clienteService.updateLocation(
              clienteId, 
              latitude, 
              longitude, 
              addressData?.direccionCompleta,
              addressData?.ciudad,
              addressData?.codigoPostal,
              addressData?.pais
            );
            await loadMyCliente();
            setSuccess('Ubicación guardada exitosamente');
            setError(null);
          }
        } catch (err) {
          console.error('Error saving location:', err);
          setError('Error al guardar la ubicación');
        } finally {
          setRequestingLocation(false);
        }
      },
      (err) => {
        console.error('Geolocation error:', err);
        let errorMessage = 'No se pudo obtener tu ubicación.';
        if (err.code === 1) {
          errorMessage = 'Permiso de ubicación denegado. Por favor, permite el acceso a la ubicación en la configuración de tu navegador.';
        } else if (err.code === 2) {
          errorMessage = 'No se pudo determinar la ubicación. Verifica tu conexión.';
        } else if (err.code === 3) {
          errorMessage = 'Tiempo de espera agotado al obtener la ubicación.';
        }
        setError(errorMessage);
        setRequestingLocation(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0
      }
    );
  };

  const handleMapSelect = async (location) => {
    if (!clienteId) {
      setError('No se pudo identificar tu perfil de cliente');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      console.log('Direcciones - handleMapSelect location:', location);
      
      // Pass all address details from the location object
      await clienteService.updateLocation(
        clienteId, 
        location.lat, 
        location.lng,
        location.direccionCompleta || location.address, // Full address string
        location.ciudad, // City
        location.codigoPostal, // Postal code
        location.pais // Country
      );
      await loadMyCliente();
      setSuccess('Ubicación guardada exitosamente');
      setShowMapPicker(false);
    } catch (err) {
      console.error('Error saving location:', err);
      setError('Error al guardar la ubicación');
    } finally {
      setLoading(false);
    }
  };

  // Get address from cliente localizacion
  const getAddressString = () => {
    if (!myCliente?.localizacion) return null;
    const loc = myCliente.localizacion;
    const parts = [
      loc.direccionCompleta || loc.direccion,
      loc.ciudad,
      loc.codigoPostal,
      loc.pais
    ].filter(Boolean);
    return parts.length > 0 ? parts.join(', ') : null;
  };

  const addressString = getAddressString();

  return (
    <DashboardLayout>
      <div className="direcciones-container">
        <div className="direcciones-header">
          <h2 className="mb-3">
            <i className="bi bi-geo-alt me-2"></i>
            Mis Direcciones
          </h2>
          <p className="text-muted">
            Gestiona tu ubicación para recibir entregas
          </p>
        </div>

        {/* Success Message */}
        {success && (
          <div className="alert alert-success alert-dismissible fade show" role="alert">
            <i className="bi bi-check-circle me-2"></i>
            {success}
            <button
              type="button"
              className="btn-close"
              onClick={() => setSuccess(null)}
              aria-label="Close"
            ></button>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="alert alert-danger alert-dismissible fade show" role="alert">
            <i className="bi bi-exclamation-triangle me-2"></i>
            {error}
            <button
              type="button"
              className="btn-close"
              onClick={() => setError(null)}
              aria-label="Close"
            ></button>
          </div>
        )}

        {/* Current Location Card */}
        <div className="card mb-4">
          <div className="card-header bg-primary text-white">
            <h5 className="mb-0">
              <i className="bi bi-geo-alt-fill me-2"></i>
              Ubicación Actual
            </h5>
          </div>
          <div className="card-body">
            {currentLocation ? (
              <div>
                <div className="mb-3">
                  <div className="d-flex align-items-center mb-2">
                    <i className="bi bi-check-circle-fill text-success me-2" style={{ fontSize: '1.2rem' }}></i>
                    <strong>Ubicación configurada</strong>
                  </div>
                  <div className="ms-4">
                    <div className="mb-2">
                      <strong>Coordenadas:</strong>
                      <div className="text-muted small">
                        Latitud: {currentLocation.lat.toFixed(6)}
                        <br />
                        Longitud: {currentLocation.lng.toFixed(6)}
                      </div>
                    </div>
                    {addressString && (
                      <div className="mb-2">
                        <strong>Dirección:</strong>
                        <div className="text-muted">
                          {addressString}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                <div className="d-flex gap-2">
                  <button
                    className="btn btn-outline-primary"
                    onClick={() => setShowMapPicker(true)}
                    disabled={loading}
                  >
                    <i className="bi bi-map me-2"></i>
                    Cambiar ubicación en mapa
                  </button>
                  <button
                    className="btn btn-outline-secondary"
                    onClick={requestBrowserLocation}
                    disabled={requestingLocation || loading}
                  >
                    <i className="bi bi-geo-alt me-2"></i>
                    {requestingLocation ? 'Obteniendo...' : 'Actualizar con mi ubicación actual'}
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div className="alert alert-warning mb-3">
                  <i className="bi bi-exclamation-triangle me-2"></i>
                  No tienes una ubicación configurada. Configura tu ubicación para poder recibir entregas.
                </div>
                <div className="d-flex gap-2">
                  <button
                    className="btn btn-primary"
                    onClick={requestBrowserLocation}
                    disabled={requestingLocation || loading}
                  >
                    <i className="bi bi-geo-alt me-2"></i>
                    {requestingLocation ? 'Obteniendo ubicación...' : 'Usar mi ubicación actual'}
                  </button>
                  <button
                    className="btn btn-outline-primary"
                    onClick={() => setShowMapPicker(true)}
                    disabled={loading}
                  >
                    <i className="bi bi-map me-2"></i>
                    Seleccionar en mapa
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Information Card */}
        <div className="card">
          <div className="card-header bg-light">
            <h6 className="mb-0">
              <i className="bi bi-info-circle me-2"></i>
              Información
            </h6>
          </div>
          <div className="card-body">
            <ul className="mb-0">
              <li>Tu ubicación se utiliza para calcular distancias y tiempos de entrega.</li>
              <li>Puedes actualizar tu ubicación en cualquier momento.</li>
              <li>La ubicación se guarda de forma segura y solo se usa para las entregas.</li>
              <li>Puedes usar la geolocalización del navegador o seleccionar manualmente en el mapa.</li>
            </ul>
          </div>
        </div>

        {/* Map Picker Modal */}
        <MapPicker
          isOpen={showMapPicker}
          onClose={() => setShowMapPicker(false)}
          onSelect={handleMapSelect}
          title="Seleccionar ubicación de entrega"
          initialCenter={currentLocation || [41.506, -5.74]}
        />
      </div>
    </DashboardLayout>
  );
}

