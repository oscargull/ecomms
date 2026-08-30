// Map-based Business Selector for Vendedor - Select POI from OpenStreetMap
import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useBusiness } from '../../../context/BusinessContext';
import { apiClient } from '../../../services/api/baseApi';
import POIDetails from '../../../components/features/map/POIDetails';
import { ZAMORA_BOUNDS } from '../../../utils/mapBounds';

delete (L.Icon.Default.prototype)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom icon for selected POI
const selectedPOIIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

function MapClickHandler({ onMapClick, hasActivePopup, onDismiss }) {
  useMapEvents({
    click: (e) => {
      if (hasActivePopup) {
        onDismiss();
        return;
      }
      const { lat, lng } = e.latlng;
      onMapClick(lat, lng);
    },
  });
  return null;
}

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

export default function NegocioSelector() {
  const { selectBusiness } = useBusiness();
  const [selectedPOI, setSelectedPOI] = useState(null);
  const [poiDetails, setPoiDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [mapCenter, setMapCenter] = useState([41.506, -5.74]); // Default center (Spain)

  // Get user's location for map center
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setMapCenter([position.coords.latitude, position.coords.longitude]);
        },
        () => {
          // Use default if geolocation fails
        }
      );
    }
  }, []);

  const detectPOI = async (lat, lng) => {
    setLoading(true);
    try {
      const overpassQuery = `
        [out:json][timeout:25];
        (
          node(around:30,${lat},${lng})[~"^(shop|amenity|tourism|office|leisure)$"~"."];
          way(around:30,${lat},${lng})[~"^(shop|amenity|tourism|office|leisure)$"~"."];
          relation(around:30,${lat},${lng})[~"^(shop|amenity|tourism|office|leisure)$"~"."];
        );
        out body;
        >;
        out skel qt;
      `;

      const response = await fetch(
        `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(overpassQuery)}`
      );
      const data = await response.json();

      if (data.elements && data.elements.length > 0) {
        const poi = data.elements.reduce((prev, current) => {
          const prevTags = Object.keys(prev.tags || {}).length;
          const currentTags = Object.keys(current.tags || {}).length;
          return currentTags > prevTags ? current : prev;
        });

        let poiLat = (poi.lat || (poi.tags && poi.tags['lat']));
        let poiLon = (poi.lon || (poi.tags && poi.tags['lon']));

        if (!poiLat || !poiLon) {
          poiLat = lat;
          poiLon = lng;
        }

        setSelectedPOI({ lat: poiLat, lng: poiLon });
        setPoiDetails({ ...poi, lat: poiLat, lon: poiLon });
      } else {
        setSelectedPOI(null);
        setPoiDetails(null);
      }
    } catch (error) {
      console.error('Error detecting POI:', error);
      setSelectedPOI(null);
      setPoiDetails(null);
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterPOI = async () => {
    if (!poiDetails || !selectedPOI) {
      alert('Por favor, selecciona un punto de interés en el mapa');
      return;
    }

    try {
      setRegistering(true);
      const tags = poiDetails.tags || {};
      
      // Map POI data to Negocio structure
      const negocioData = {
        name: tags.name || 'Negocio sin nombre',
        type: mapOSMTagsToTipo(tags),
        latitude: selectedPOI.lat,
        longitude: selectedPOI.lng,
        fullAddress: extractAddress(tags),
        city: tags['addr:city'] || undefined,
        postalCode: tags['addr:postcode'] || undefined,
        country: tags['addr:country'] || 'España',
        phone: tags.phone || undefined,
        email: undefined, // OSM doesn't typically have email
        website: tags.website || tags['contact:website'] || undefined,
        source: 'OSM',
        active: true,
        verified: true
      };

      // Create negocio from POI
      const createdNegocio = await apiClient.post('/businesses/register-business', negocioData);
      
      // Get the created business ID from response
      const businessId = createdNegocio?.business_id || createdNegocio?.businessId;
      
      if (!businessId) {
        throw new Error('No se pudo obtener el ID del negocio creado');
      }

      // Select the newly created business
      const result = await selectBusiness(businessId);
      if (result.success) {
        // Business registered and selected successfully - component will unmount
      } else {
        alert('Negocio registrado pero no se pudo seleccionar: ' + result.error);
      }
    } catch (error) {
      console.error('Error registering POI as business:', error);
      let errorMessage = 'Error desconocido al registrar el negocio';
      
      // Extract error message from API response
      if (error.message) {
        errorMessage = error.message;
        
        // Handle specific HTTP status codes
        if (error.status === 403) {
          errorMessage = 'Acceso denegado. Asegúrate de estar autenticado como VENDEDOR.';
        } else if (error.status === 401) {
          errorMessage = 'No autenticado. Por favor, inicia sesión nuevamente.';
        }
      }
      
      alert('Error al registrar el negocio: ' + errorMessage);
    } finally {
      setRegistering(false);
    }
  };

  return (
    <div className="h-100 d-flex flex-column bg-white">
      {/* Header */}
      <div className="p-4 border-bottom bg-light">
        <h3 className="mb-2">Selecciona tu Negocio</h3>
        <p className="text-muted mb-0">
          Haz clic en el mapa para detectar un punto de interés (POI) y registrarlo como tu negocio.
        </p>
      </div>

      {/* Map and Sidebar */}
      <div className="flex-grow-1 d-flex" style={{ overflow: 'hidden' }}>
        {/* Map */}
        <div className="flex-grow-1" style={{ position: 'relative' }}>
          <MapContainer
            center={mapCenter}
            zoom={13}
            style={{ height: '100%', width: '100%' }}
            maxBounds={L.latLngBounds(
              L.latLng(ZAMORA_BOUNDS.southWest[0], ZAMORA_BOUNDS.southWest[1]),
              L.latLng(ZAMORA_BOUNDS.northEast[0], ZAMORA_BOUNDS.northEast[1])
            )}
            maxBoundsViscosity={1.0}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              bounds={L.latLngBounds(
                L.latLng(ZAMORA_BOUNDS.southWest[0], ZAMORA_BOUNDS.southWest[1]),
                L.latLng(ZAMORA_BOUNDS.northEast[0], ZAMORA_BOUNDS.northEast[1])
              )}
            />
            <MapClickHandler 
              onMapClick={detectPOI}
              hasActivePopup={!!(selectedPOI && poiDetails)}
              onDismiss={() => {
                setSelectedPOI(null);
                setPoiDetails(null);
              }}
            />
            
            {/* Selected POI Marker */}
            {selectedPOI && poiDetails && (
              <Marker
                position={[selectedPOI.lat, selectedPOI.lng]}
                icon={selectedPOIIcon}
              >
                <Popup>
                  <POIDetails poi={poiDetails} />
                </Popup>
              </Marker>
            )}
          </MapContainer>

          {loading && (
            <div style={{
              position: 'absolute',
              top: '10px',
              left: '50%',
              transform: 'translateX(-50%)',
              background: 'white',
              padding: '8px 16px',
              borderRadius: '20px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
              zIndex: 1000,
              fontSize: '14px'
            }}>
              🔍 Detectando punto de interés...
            </div>
          )}
        </div>

        {/* Sidebar - POI Details and Register */}
        <div className="border-start bg-white" style={{ width: '400px', overflowY: 'auto' }}>
          {selectedPOI && poiDetails ? (
            <div className="p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5>Punto de Interés Detectado</h5>
                <button
                  className="btn btn-sm btn-outline-secondary"
                  onClick={() => {
                    setSelectedPOI(null);
                    setPoiDetails(null);
                  }}
                >
                  <i className="bi bi-x"></i>
                </button>
              </div>

              {/* POI Details */}
              <div className="mb-4">
                <POIDetails poi={poiDetails} />
              </div>

              {/* Mapped Business Info Preview */}
              <div className="card border mb-4">
                <div className="card-header bg-light">
                  <h6 className="mb-0">Información del Negocio</h6>
                </div>
                <div className="card-body">
                  <div className="mb-2">
                    <strong>Nombre:</strong>
                    <p className="mb-0">{poiDetails.tags?.name || 'Negocio sin nombre'}</p>
                  </div>
                  <div className="mb-2">
                    <strong>Tipo:</strong>
                    <p className="mb-0 text-capitalize">
                      {mapOSMTagsToTipo(poiDetails.tags || {}).replace(/_/g, ' ')}
                    </p>
                  </div>
                  {extractAddress(poiDetails.tags || {}) && (
                    <div className="mb-2">
                      <strong>Dirección:</strong>
                      <p className="mb-0">{extractAddress(poiDetails.tags || {})}</p>
                    </div>
                  )}
                  {poiDetails.tags?.phone && (
                    <div className="mb-2">
                      <strong>Teléfono:</strong>
                      <p className="mb-0">{poiDetails.tags.phone}</p>
                    </div>
                  )}
                  <div className="mb-0">
                    <strong>Ubicación:</strong>
                    <p className="mb-0 small text-muted">
                      Lat: {selectedPOI.lat.toFixed(6)}, Lng: {selectedPOI.lng.toFixed(6)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Register Button */}
              <button
                className="btn btn-primary w-100"
                onClick={handleRegisterPOI}
                disabled={registering}
              >
                {registering ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                    Registrando...
                  </>
                ) : (
                  <>
                    <i className="bi bi-check-circle me-2"></i>
                    Registrar este Negocio
                  </>
                )}
              </button>

              <p className="text-muted small mt-3 mb-0">
                <i className="bi bi-info-circle me-1"></i>
                Este punto de interés será registrado como tu negocio y asociado a tu cuenta.
              </p>
            </div>
          ) : (
            <div className="p-4">
              <div className="text-center py-5">
                <i className="bi bi-geo-alt fs-1 text-muted mb-3"></i>
                <h5 className="mb-3">Selecciona un Punto de Interés</h5>
                <p className="text-muted">
                  Haz clic en cualquier lugar del mapa para detectar negocios, tiendas, restaurantes u otros puntos de interés cercanos.
                </p>
                <div className="mt-4">
                  <div className="alert alert-info">
                    <small>
                      <strong>Tipos de negocios detectables:</strong>
                      <ul className="mb-0 mt-2 text-start">
                        <li>Tiendas (supermercados, panaderías, etc.)</li>
                        <li>Restaurantes y cafeterías</li>
                        <li>Servicios (bancos, farmacias, etc.)</li>
                        <li>Hoteles y turismo</li>
                        <li>Y más...</li>
                      </ul>
                    </small>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
