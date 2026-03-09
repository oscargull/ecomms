import { useState, useEffect, useRef } from 'react';
import { MapContainer, Marker, Popup, TileLayer, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './MapPicker.css';
import POIDetails from './POIDetails';
import { ZAMORA_BOUNDS } from '../../../utils/mapBounds';
import { negocioService } from '../../../services/api/negocioService';
import { getNegocioIconPath } from '../../../utils/helpers';
import TiendaDetailsModal from '../../modals/TiendaDetailsModal';

delete (L.Icon.Default.prototype)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Función para crear icono personalizado basado en el tipo de negocio
const createNegocioIcon = (tipo) => {
  const iconPath = getNegocioIconPath(tipo);
  return new L.Icon({
    iconUrl: iconPath,
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [30, 30],
    iconAnchor: [15, 30],
    popupAnchor: [0, -30],
    shadowSize: [41, 41]
  });
};

function MapClickHandler({ onMapClick }) {
  useMapEvents({
    click: (e) => {
      const { lat, lng } = e.latlng;
      onMapClick(lat, lng);
    },
  });
  return null;
}

const MapPicker = ({ 
  isOpen, 
  onClose, 
  onSelect, 
  title = 'Seleccionar ubicación',
  initialCenter = [41.506, -5.74]
}) => {
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [poiDetails, setPoiDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [clickedLocation, setClickedLocation] = useState(null);
  const [negocios, setNegocios] = useState([]);
  const [selectedNegocio, setSelectedNegocio] = useState(null);
  const [selectedNegocioForModal, setSelectedNegocioForModal] = useState(null);
  const negocioClickedRef = useRef(false); // Ref para evitar que detectPOI se ejecute cuando se hace clic en un negocio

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

  const detectPOI = async (lat, lng) => {
    console.log('[MapPicker] detectPOI called with:', { lat, lng, negocioClickedRef: negocioClickedRef.current });
    // Si se acaba de hacer clic en un negocio, no ejecutar detectPOI
    if (negocioClickedRef.current) {
      console.log('[MapPicker] Skipping detectPOI - negocio was clicked');
      negocioClickedRef.current = false;
      return;
    }
    
    console.log('[MapPicker] Starting POI detection...');
    setLoading(true);
    setClickedLocation({ lat, lng });
    // Limpiar selección de negocio cuando se hace clic en el mapa
    setSelectedNegocio(null);
    try {
      // First, get the full address and details from Nominatim
      const addressData = await reverseGeocode(lat, lng);
      const fullAddress = addressData?.direccionCompleta;
      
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

        const tags = poi.tags || {};
        const name = tags.name || 'Ubicación seleccionada';
        // Use Nominatim address if available, otherwise fallback to OSM tags
        const fallbackAddress = [
          tags['addr:street'],
          tags['addr:housenumber'],
          tags['addr:city']
        ].filter(Boolean).join(', ') || undefined;

        setSelectedLocation({
          lat: poiLat,
          lng: poiLon,
          name,
          address: fullAddress || fallbackAddress, // Prefer Nominatim full address
          // Include all address details for saving
          direccionCompleta: addressData?.direccionCompleta || fullAddress || fallbackAddress,
          ciudad: addressData?.ciudad || tags['addr:city'] || null,
          codigoPostal: addressData?.codigoPostal || tags['addr:postcode'] || null,
          pais: addressData?.pais || tags['addr:country'] || null
        });
        setPoiDetails({ ...poi, lat: poiLat, lon: poiLon });
      } else {
        // No POI found, but we still have the address from Nominatim
        setSelectedLocation({
          lat,
          lng,
          name: 'Ubicación seleccionada',
          address: fullAddress, // Use Nominatim address
          // Include all address details for saving
          direccionCompleta: addressData?.direccionCompleta || fullAddress,
          ciudad: addressData?.ciudad || null,
          codigoPostal: addressData?.codigoPostal || null,
          pais: addressData?.pais || null
        });
        setPoiDetails(null);
      }
    } catch (error) {
      console.error('Error detecting POI:', error);
      // Try to at least get the address from Nominatim
      try {
        const addressData = await reverseGeocode(lat, lng);
        const fullAddress = addressData?.direccionCompleta;
        setSelectedLocation({
          lat,
          lng,
          name: 'Ubicación seleccionada',
          address: fullAddress,
          // Include all address details for saving
          direccionCompleta: addressData?.direccionCompleta || fullAddress,
          ciudad: addressData?.ciudad || null,
          codigoPostal: addressData?.codigoPostal || null,
          pais: addressData?.pais || null
        });
      } catch (geocodeError) {
        setSelectedLocation({
          lat,
          lng,
          name: 'Ubicación seleccionada',
          address: undefined,
          direccionCompleta: undefined,
          ciudad: null,
          codigoPostal: null,
          pais: null
        });
      }
      setPoiDetails(null);
    } finally {
      setLoading(false);
    }
  };

  // Cargar negocios cuando se abre el mapa
  useEffect(() => {
    if (isOpen) {
      console.log('[MapPicker] Map opened, fetching negocios...');
      const fetchNegocios = async () => {
        try {
          const response = await negocioService.getAll();
          const negociosData = response?.data || response || [];
          console.log('[MapPicker] Raw negocios data:', negociosData);
          // Filtrar negocios con coordenadas válidas
          const negociosWithLocation = negociosData.filter(negocio => {
            const lat = negocio?.latitud ?? negocio?.localizacion?.latitud;
            const lng = negocio?.longitud ?? negocio?.localizacion?.longitud;
            return lat != null && lng != null && !isNaN(lat) && !isNaN(lng);
          });
          console.log('[MapPicker] Negocios with valid location:', negociosWithLocation.length, negociosWithLocation);
          setNegocios(negociosWithLocation);
        } catch (err) {
          console.error('[MapPicker] Error cargando negocios:', err);
        }
      };
      fetchNegocios();
    }
  }, [isOpen]);

  // Manejar clic en un negocio
  const handleNegocioClick = (negocio) => {
    console.log('[MapPicker] handleNegocioClick called with negocio:', negocio);
    const lat = negocio?.latitud ?? negocio?.localizacion?.latitud;
    const lng = negocio?.longitud ?? negocio?.localizacion?.longitud;
    
    console.log('[MapPicker] Extracted coordinates:', { lat, lng });
    
    if (!lat || !lng) {
      console.warn('[MapPicker] Invalid coordinates, returning early');
      return;
    }

    // Marcar que se hizo clic en un negocio para evitar que detectPOI se ejecute
    negocioClickedRef.current = true;
    console.log('[MapPicker] Set negocioClickedRef to true');
    
    // Limpiar POI details cuando se selecciona un negocio
    setPoiDetails(null);
    
    // Establecer la ubicación seleccionada con los datos del negocio
    const selectedLocationData = {
      lat: Number(lat),
      lng: Number(lng),
      name: negocio.nombre || 'Negocio',
      address: negocio.direccion || negocio.localizacion?.direccionCompleta || negocio.localizacion?.direccion || '',
      direccionCompleta: negocio.direccion || negocio.localizacion?.direccionCompleta || negocio.localizacion?.direccion || '',
      ciudad: negocio.ciudad || negocio.localizacion?.ciudad || null,
      codigoPostal: negocio.codigoPostal || negocio.localizacion?.codigoPostal || null,
      pais: negocio.pais || negocio.localizacion?.pais || 'España'
    };
    
    console.log('[MapPicker] Setting selectedLocation with data:', selectedLocationData);
    console.log('[MapPicker] Negocio object included:', selectedLocationData.negocio);
    
    setSelectedNegocio(negocio);
    setSelectedLocation(selectedLocationData);
    setClickedLocation({ lat: Number(lat), lng: Number(lng) });
    
    // Resetear el flag después de un breve delay
    setTimeout(() => {
      console.log('[MapPicker] Resetting negocioClickedRef to false');
      negocioClickedRef.current = false;
    }, 300);
  };

  const handleConfirm = () => {
    console.log('[MapPicker] handleConfirm called');
    console.log('[MapPicker] selectedLocation:', selectedLocation);
    console.log('[MapPicker] selectedNegocio:', selectedNegocio);
    console.log('[MapPicker] poiDetails:', poiDetails);
    
    if (selectedLocation) {
      // Incluir POI details en la ubicación seleccionada para que el formulario pueda usar datos más ricos
      const locationWithPOI = {
        ...selectedLocation,
        poiDetails: poiDetails // Incluir los detalles del POI con todos los tags de OSM
      };
      console.log('[MapPicker] Calling onSelect with location:', locationWithPOI);
      onSelect(locationWithPOI);
      handleClose();
    } else {
      console.warn('[MapPicker] No selectedLocation to confirm');
    }
  };

  const handleClose = () => {
    setSelectedLocation(null);
    setPoiDetails(null);
    setClickedLocation(null);
    setSelectedNegocio(null);
    onClose();
  };

  useEffect(() => {
    if (isOpen) {
      setSelectedLocation(null);
      setPoiDetails(null);
      setClickedLocation(null);
      setSelectedNegocio(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="map-picker-overlay">
      <div className="map-picker-container">
        <div className="map-picker-header">
          <h3>{title}</h3>
          <button onClick={handleClose} className="map-picker-close">×</button>
        </div>
        <div className="map-picker-content">
          <div className="map-picker-instructions">
            <p>Haz clic en el mapa o en un negocio existente para seleccionar una ubicación</p>
            {selectedLocation && (
              <div className="map-picker-selected-info">
                <strong>📍 {selectedLocation.name}</strong>
                {selectedLocation.address && (
                  <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                    {selectedLocation.address}
                  </div>
                )}
                {selectedNegocio && (
                  <div style={{ fontSize: '11px', color: '#28a745', marginTop: '4px', fontWeight: 'bold' }}>
                    ✓ Negocio existente seleccionado
                  </div>
                )}
                <div style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>
                  Lat: {selectedLocation.lat.toFixed(6)}, Lng: {selectedLocation.lng.toFixed(6)}
                </div>
              </div>
            )}
          </div>
          <div className="map-picker-map-container">
            <MapContainer
              center={clickedLocation ? [clickedLocation.lat, clickedLocation.lng] : initialCenter}
              zoom={clickedLocation ? 18 : 16}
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
              <MapClickHandler onMapClick={detectPOI} />
              
              {/* Mostrar marcadores de negocios existentes */}
              {negocios.map(negocio => {
                const negocioId = negocio?.negocio_id ?? negocio?.negocioId;
                const lat = negocio?.latitud ?? negocio?.localizacion?.latitud;
                const lng = negocio?.longitud ?? negocio?.localizacion?.longitud;
                const nombre = negocio?.nombre || 'Negocio sin nombre';
                const tipo = negocio?.tipo;
                
                if (!lat || !lng || isNaN(lat) || isNaN(lng)) {
                  return null;
                }

                // Crear icono personalizado basado en el tipo
                const customIcon = createNegocioIcon(tipo);

                return (
                  <Marker
                    key={negocioId}
                    position={[Number(lat), Number(lng)]}
                    icon={customIcon}
                    eventHandlers={{
                      click: (e) => {
                        console.log('[MapPicker] Marker clicked for negocio:', negocio);
                        console.log('[MapPicker] Event:', e);
                        // Prevenir que el evento se propague al mapa
                        if (e.originalEvent) {
                          console.log('[MapPicker] Stopping event propagation');
                          L.DomEvent.stopPropagation(e.originalEvent);
                        }
                        handleNegocioClick(negocio);
                      }
                    }}
                  >
                    <Popup>
                      <div style={{ textAlign: 'center' }}>
                        <strong>{nombre}</strong>
                        <br />
                        {tipo && <span className="text-muted">{tipo}</span>}
                        <br />
                        <button
                          className="btn btn-sm btn-primary mt-2"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedNegocioForModal(negocio);
                          }}
                        >
                          Ver más
                        </button>
                      </div>
                    </Popup>
                  </Marker>
                );
              })}
              
              {/* Marcador de ubicación seleccionada */}
              {selectedLocation && (
                <Marker position={[selectedLocation.lat, selectedLocation.lng]}>
                  <Popup>
                    {poiDetails ? (
                      <POIDetails poi={poiDetails} />
                    ) : selectedNegocio ? (
                      <div>
                        <strong>{selectedLocation.name}</strong>
                        <br />
                        <div style={{ fontSize: '12px', color: '#28a745', marginTop: '4px' }}>
                          Negocio existente seleccionado
                        </div>
                      </div>
                    ) : (
                      <div>
                        <strong>{selectedLocation.name}</strong>
                        <br />
                        <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                          Lat: {selectedLocation.lat.toFixed(6)}
                          <br />
                          Lng: {selectedLocation.lng.toFixed(6)}
                        </div>
                      </div>
                    )}
                  </Popup>
                </Marker>
              )}
            </MapContainer>
          </div>
          {loading && (
            <div className="map-picker-loading">
              🔍 Detectando ubicación...
            </div>
          )}
        </div>
        <div className="map-picker-footer">
          <button onClick={handleClose} className="map-picker-btn map-picker-btn-cancel">
            Cancelar
          </button>
          <button 
            onClick={handleConfirm} 
            className="map-picker-btn map-picker-btn-confirm"
            disabled={!selectedLocation}
          >
            Confirmar selección
          </button>
        </div>
      </div>

      {/* Modal de detalles de tienda */}
      {selectedNegocioForModal && (
        <TiendaDetailsModal
          negocio={selectedNegocioForModal}
          onClose={() => setSelectedNegocioForModal(null)}
        />
      )}
    </div>
  );
};

export default MapPicker;


