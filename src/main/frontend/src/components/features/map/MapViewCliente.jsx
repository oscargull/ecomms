import { useState, useRef, useEffect } from 'react';
import { MapContainer, Marker, Popup, TileLayer, useMapEvents, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-routing-machine/dist/leaflet-routing-machine.css';
import './Map.css';
import { negocioService } from '../../../services/api/negocioService';
import { deliveryService } from '../../../services/api/deliveryService';
import { useCliente } from '../../../context/ClienteContext';
import { ZAMORA_BOUNDS } from '../../../utils/mapBounds';
import { subscribeToDeliveries } from '../../../services/websocketService';
import { getNegocioIconPath } from '../../../utils/helpers';
import TiendaDetailsModal from '../../modals/TiendaDetailsModal';

delete (L.Icon.Default.prototype)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const deliveryIcon = new L.Icon({
  iconUrl: '/camion.gif',
  iconSize: [40, 40],
  iconAnchor: [20, 20],
  popupAnchor: [0, -20],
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

function DeliveryAnimation({ route, isActive, routeId }) {
  const [currentPosition, setCurrentPosition] = useState(null);
  const [progress, setProgress] = useState(0);
  const animationRef = useRef();
  const startTimeRef = useRef(null);

  useEffect(() => {
    if (!route || !isActive) {
      setCurrentPosition(null);
      setProgress(0);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      startTimeRef.current = null;
      return;
    }

    const { routeCoordinates } = route;
    const totalPoints = routeCoordinates.length;
    // Duración total en segundos; si no viene definida usamos un valor por defecto
    // Nota: queremos que la animación termine exactamente cuando termina la entrega simulada.
    const totalDurationSeconds = route.duration && route.duration > 0 ? route.duration : 45;
    const totalDurationMs = totalDurationSeconds * 1000;

    startTimeRef.current = performance.now();

    const animate = () => {
      if (!startTimeRef.current) {
        startTimeRef.current = performance.now();
      }

      const now = performance.now();
      const elapsed = now - startTimeRef.current;
      const t = Math.min(elapsed / totalDurationMs, 1); // 0..1

      // Índice del punto actual en función del progreso temporal
      const index = Math.min(
        totalPoints - 1,
        Math.floor(t * (totalPoints - 1))
      );

      setCurrentPosition(routeCoordinates[index]);
      setProgress(t * 100);

      if (t < 1) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        // Aseguramos que termine en el último punto
        setCurrentPosition(routeCoordinates[totalPoints - 1]);
        setProgress(100);
      }
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      startTimeRef.current = null;
    };
  }, [route, isActive]);

  if (!currentPosition || !route) return null;

  // Use different colors for different routes
  const colors = ['#007bff', '#28a745', '#ffc107', '#dc3545', '#17a2b8'];
  const colorIndex = routeId ? parseInt(routeId.toString().slice(-1), 16) % colors.length : 0;
  const routeColor = colors[colorIndex];

  return (
    <>
      <Polyline
        positions={route.routeCoordinates}
        color={routeColor}
        weight={4}
        opacity={0.7}
      />
      <Marker position={currentPosition} icon={deliveryIcon}>
        <Popup>
          <div style={{ textAlign: 'center' }}>
            <strong>🚚 En camino</strong>
            <br />
            Compra #{route.compraId || 'N/A'}
            <br />
            Progreso: {Math.round(progress)}%
            <br />
            Distancia: {(route.distance / 1000).toFixed(1)} km
            <br />
            Tiempo estimado: {Math.round(route.duration / 60)} min
          </div>
        </Popup>
      </Marker>
    </>
  );
}

const MapViewCliente = () => {
  const [negocios, setNegocios] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeDeliveries, setActiveDeliveries] = useState([]); // Array of { routeId, route, startPoint }
  const [testingAnimation, setTestingAnimation] = useState(false);
  const [selectedNegocio, setSelectedNegocio] = useState(null);
  const { myCliente } = useCliente();

  // Fetch all negocios on component mount
  useEffect(() => {
    const fetchNegocios = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await negocioService.getAll();
        const negociosData = response?.data || response || [];
        // Filter out negocios without valid coordinates
        const negociosWithLocation = negociosData.filter(negocio => {
          const lat = negocio?.latitude ?? negocio?.location?.latitude;
          const lng = negocio?.longitude ?? negocio?.location?.longitude;
          return lat != null && lng != null && !isNaN(lat) && !isNaN(lng);
        });
        setNegocios(negociosWithLocation);
        console.log('Loaded negocios:', negociosWithLocation);
      } catch (err) {
        console.error('Error fetching negocios:', err);
        setError(err.message || 'Error al cargar negocios');
      } finally {
        setLoading(false);
      }
    };

    fetchNegocios();
  }, []);

  // Función auxiliar para convertir DeliveryStatus a formato de entrega activa
  const convertDeliveryToActive = (delivery) => {
    const route = delivery.route;
    if (!route || !route.metrics) {
      console.warn('Entrega sin ruta o métricas:', delivery);
      return null;
    }

    const routeGeometry = route.metrics.routeGeometry || [];
    const waypoints = route.waypoints || [];
    const firstWaypoint = waypoints.find(wp => wp.type === 'store');
    const lastWaypoint = waypoints.find(wp => wp.type === 'destination') || waypoints[waypoints.length - 1];
    
    const from = firstWaypoint ? [firstWaypoint.lat, firstWaypoint.lon] : 
                 routeGeometry.length > 0 ? routeGeometry[0] : null;
    const to = lastWaypoint ? [lastWaypoint.lat, lastWaypoint.lon] : 
               routeGeometry.length > 0 ? routeGeometry[routeGeometry.length - 1] : null;

    if (!from || !to || routeGeometry.length === 0) {
      console.warn('Entrega sin coordenadas válidas:', delivery);
      return null;
    }

    return {
      routeId: delivery.deliveryId,
      compraId: delivery.purchaseId,
      route: {
        from,
        to,
        routeCoordinates: routeGeometry,
        distance: route.metrics.totalDistanceMeters || 0,
        duration: route.metrics.simulatedDurationSeconds || route.metrics.totalDurationSeconds || 0,
        compraId: delivery.compraId
      },
      startPoint: from
    };
  };

  // Cargar entregas activas iniciales y suscribirse a actualizaciones en tiempo real vía WebSocket
  useEffect(() => {
    const fetchActiveDeliveries = async () => {
      try {
        const deliveries = await deliveryService.getActiveDeliveriesRedis();
        console.log('📦 [MapViewCliente] Entregas activas cargadas desde Redis:', deliveries);

        // Obtener el clienteId del cliente actual
        const currentClienteId = myCliente?.customer_id ?? myCliente?.customerId;

        const convertedDeliveries = deliveries
          .filter(delivery => {
            // Solo mostrar entregas activas con ruta
            if (delivery.status !== 'ACTIVE' || !delivery.route) {
              return false;
            }
            // Filtrar solo las entregas del cliente actual
            const deliveryClienteId = delivery.customerId;
            return deliveryClienteId && currentClienteId && 
                   String(deliveryClienteId) === String(currentClienteId);
          })
          .map(convertDeliveryToActive)
          .filter(Boolean); // Filtrar nulls

        console.log('✅ [MapViewCliente] Entregas convertidas:', convertedDeliveries.length);
        setActiveDeliveries(convertedDeliveries);
      } catch (err) {
        if (err.status === 403 || err.response?.status === 403) {
          console.log('⚠️ [MapViewCliente] Acceso denegado al endpoint de entregas activas.');
          setActiveDeliveries([]);
        } else {
          console.error('❌ [MapViewCliente] Error al cargar entregas activas:', err);
        }
      }
    };

    // Cargar entregas iniciales
    fetchActiveDeliveries();

    // Suscripción WebSocket para actualizaciones en tiempo real desde Redis Pub/Sub
    console.log('🔌 [MapViewCliente] Suscribiéndose a actualizaciones de entregas vía WebSocket...');
    const unsubscribe = subscribeToDeliveries((update) => {
      console.log('📨 [MapViewCliente] Actualización recibida vía WebSocket:', update);
      console.log('📨 [MapViewCliente] Tipo de evento:', update.eventType);
      console.log('📨 [MapViewCliente] DeliveryId:', update.deliveryId);
      console.log('📨 [MapViewCliente] CompraId:', update.purchaseId);
      console.log('📨 [MapViewCliente] ClienteId:', update.customerId);

      // Validar que la actualización tenga los datos necesarios
      if (!update.eventType) {
        console.warn('⚠️ [MapViewCliente] Actualización sin eventType:', update);
        return;
      }

      // Obtener el clienteId del cliente actual
      const currentClienteId = myCliente?.customer_id ?? myCliente?.customerId;
      const updateClienteId = update.customerId;

      console.log('🔍 [MapViewCliente] Comparando clienteId - actual:', currentClienteId, 'update:', updateClienteId);

      // Solo procesar actualizaciones de entregas del cliente actual
      if (!updateClienteId || !currentClienteId || 
          String(updateClienteId) !== String(currentClienteId)) {
        console.log('ℹ️ [MapViewCliente] Actualización ignorada (no es del cliente actual) - actual:', currentClienteId, 'update:', updateClienteId);
        return;
      }

      setActiveDeliveries(prev => {
        switch (update.eventType) {
          case 'DELIVERY_STARTED':
            console.log('🚀 [MapViewCliente] Nueva entrega iniciada:', update.deliveryId);
            
            if (!update.route) {
              console.warn('⚠️ [MapViewCliente] DELIVERY_STARTED sin ruta:', update);
              return prev;
            }

            const newDelivery = convertDeliveryToActive(update);
            if (!newDelivery) {
              console.warn('⚠️ [MapViewCliente] No se pudo convertir la entrega:', update);
              return prev;
            }

            // Verificar que no exista ya esta entrega
            const exists = prev.some(d => d.routeId === newDelivery.routeId);
            if (exists) {
              console.log('ℹ️ [MapViewCliente] Entrega ya existe, actualizando:', newDelivery.routeId);
              return prev.map(d => 
                d.routeId === newDelivery.routeId ? newDelivery : d
              );
            }

            console.log('✅ [MapViewCliente] Agregando nueva entrega con animación:', newDelivery.routeId);
            return [...prev, newDelivery];

          case 'STATUS_UPDATED':
            console.log('🔄 [MapViewCliente] Estado actualizado:', update.deliveryId, '->', update.status);
            // Si la ruta cambió, actualizarla
            if (update.route) {
              const updatedDelivery = convertDeliveryToActive(update);
              if (updatedDelivery) {
                return prev.map(delivery =>
                  delivery.routeId === update.deliveryId ? updatedDelivery : delivery
                );
              }
            }
            return prev;

          case 'DELIVERY_COMPLETED':
            console.log('✅ [MapViewCliente] Entrega completada, removiendo:', update.deliveryId);
            console.log('📊 [MapViewCliente] Entregas antes de remover:', prev.length);
            console.log('📊 [MapViewCliente] IDs de entregas actuales:', prev.map(d => d.routeId));
            const filtered = prev.filter(delivery => delivery.routeId !== update.deliveryId);
            console.log('📊 [MapViewCliente] Entregas después de remover:', filtered.length);
            if (filtered.length === prev.length) {
              console.warn('⚠️ [MapViewCliente] La entrega no fue removida - deliveryId no coincide:', update.deliveryId);
            }
            return filtered;

          default:
            console.log('ℹ️ [MapViewCliente] Tipo de evento desconocido:', update.eventType);
            return prev;
        }
      });
    });

    return () => {
      console.log('🔌 [MapViewCliente] Desuscribiéndose de actualizaciones de entregas');
      unsubscribe();
    };
  }, [myCliente]);

  // Handle negocio marker click - abrir modal con detalles
  const handleNegocioClick = async (negocioId) => {
    try {
      const response = await negocioService.getById(negocioId);
      const negocio = response?.data || response;
      setSelectedNegocio(negocio);
    } catch (err) {
      console.error('Error fetching negocio:', err);
      // Si falla, intentar usar el negocio de la lista
      const negocioFromList = negocios.find(n => 
        (n.business_id ?? n.businessId) === negocioId
      );
      if (negocioFromList) {
        setSelectedNegocio(negocioFromList);
      }
    }
  };

  const calculateRoute = async (from, to) => {
    try {
      const response = await fetch(
        `https://router.project-osrm.org/route/v1/driving/${from[1]},${from[0]};${to[1]},${to[0]}?overview=full&geometries=geojson`
      );
      const data = await response.json();

      if (data.routes && data.routes.length > 0) {
        const route = data.routes[0];
        const coordinates = route.geometry.coordinates.map((coord) => 
          [coord[1], coord[0]]
        );

        return {
          from,
          to,
          routeCoordinates: coordinates,
          distance: route.distance,
          duration: route.duration
        };
      }
    } catch (error) {
      console.error('Error calculating route:', error);
    }
    return null;
  };

  // Test function to trigger delivery animation manually
  const testDeliveryAnimation = async () => {
    setTestingAnimation(true);
    try {
      // Get origin: use first negocio or default test location
      let from = [41.506, -5.74]; // Default test location (Spain)
      if (negocios.length > 0) {
        const firstNegocio = negocios[0];
        const lat = firstNegocio?.latitude ?? firstNegocio?.location?.latitude;
        const lng = firstNegocio?.longitude ?? firstNegocio?.location?.longitude;
        if (lat != null && lng != null) {
          from = [Number(lat), Number(lng)];
        }
      }

      // Get destination: use cliente location or default test location
      let to = [41.510, -5.745]; // Default test destination (slightly different from origin)
      if (myCliente?.latitude && myCliente?.longitude) {
        to = [myCliente.latitude, myCliente.longitude];
      } else {
        // Try to get from localStorage
        const savedLocation = localStorage.getItem('cliente_location');
        if (savedLocation) {
          try {
            const location = JSON.parse(savedLocation);
            if (location.latitud && location.longitud) {
              to = [location.latitud, location.longitud];
            }
          } catch (e) {
            console.error('Error parsing saved location:', e);
          }
        }
      }

      console.log('Testing delivery animation from', from, 'to', to);
      const route = await calculateRoute(from, to);
      if (route) {
        console.log('Test route calculated successfully:', route);
        // Add test route to active deliveries temporarily
        const testDelivery = {
          routeId: `test-${Date.now()}`,
          compraId: 999,
          route: {
            ...route,
            compraId: 999
          },
          startPoint: from
        };
        setActiveDeliveries(prev => [...prev, testDelivery]);
        // Remove test delivery after 30 seconds
        setTimeout(() => {
          setActiveDeliveries(prev => prev.filter(d => d.routeId !== testDelivery.routeId));
        }, 30000);
      } else {
        console.error('Failed to calculate test route');
        alert('Error: No se pudo calcular la ruta de prueba');
      }
    } catch (err) {
      console.error('Error testing delivery animation:', err);
      alert('Error al probar la animación: ' + err.message);
    } finally {
      setTestingAnimation(false);
    }
  };

  // Las entregas activas se cargan inicialmente y luego se actualizan en tiempo real
  // vía WebSocket cuando se publican eventos en Redis Pub/Sub

  // Calculate center of map based on negocios, or use default
  const getMapCenter = () => {
    if (negocios.length === 0) {
      return [41.506, -5.74]; // Default center (Spain)
    }
    
    const validCoords = negocios
      .map(negocio => {
        const lat = negocio?.latitude ?? negocio?.location?.latitude;
        const lng = negocio?.longitude ?? negocio?.location?.longitude;
        return lat != null && lng != null ? [Number(lat), Number(lng)] : null;
      })
      .filter(Boolean);
    
    if (validCoords.length === 0) {
      return [41.506, -5.74];
    }
    
    const avgLat = validCoords.reduce((sum, coord) => sum + coord[0], 0) / validCoords.length;
    const avgLng = validCoords.reduce((sum, coord) => sum + coord[1], 0) / validCoords.length;
    
    return [avgLat, avgLng];
  };

  return (
    <div style={{ position: 'relative', height: '100vh', width: '100%' }}>
      <MapContainer
        center={getMapCenter()}
        zoom={13}
        style={{ height: '100vh', width: '100%' }}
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
        
        {/* Render markers for all negocios */}
        {negocios.map(negocio => {
          const negocioId = negocio?.business_id ?? negocio?.businessId;
          const lat = negocio?.latitude ?? negocio?.location?.latitude;
          const lng = negocio?.longitude ?? negocio?.location?.longitude;
          const nombre = negocio?.name || 'Negocio sin nombre';
          const tipo = negocio?.type;
          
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
                click: () => {
                  handleNegocioClick(negocioId);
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
                      handleNegocioClick(negocioId);
                    }}
                  >
                    Ver más
                  </button>
                </div>
              </Popup>
            </Marker>
          );
        })}

        {/* Render start points and animations for all active deliveries */}
        {activeDeliveries.map((delivery) => (
          <>
            {delivery.startPoint && (
              <Marker position={delivery.startPoint} key={`start-${delivery.routeId}`}>
                <Popup>
                  <div style={{ textAlign: 'center' }}>
                    <strong>🏠 Punto de partida</strong>
                    <br />
                    Compra #{delivery.compraId}
                  </div>
                </Popup>
              </Marker>
            )}
            <DeliveryAnimation 
              route={delivery.route} 
              isActive={true} 
              routeId={delivery.routeId}
              key={`animation-${delivery.routeId}`}
            />
          </>
        ))}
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
          🔍 Cargando negocios...
        </div>
      )}

      {error && (
        <div style={{
          position: 'absolute',
          top: '10px',
          left: '50%',
          transform: 'translateX(-50%)',
          background: '#f8d7da',
          color: '#721c24',
          padding: '8px 16px',
          borderRadius: '20px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
          zIndex: 1000,
          fontSize: '14px'
        }}>
          ⚠️ {error}
        </div>
      )}

      {/* Active deliveries counter */}
      {activeDeliveries.length > 0 && (
        <div style={{
          position: 'absolute',
          top: '10px',
          right: '10px',
          zIndex: 1000,
          padding: '10px 16px',
          background: '#28a745',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          fontSize: '14px',
          fontWeight: '600',
          boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
        }}>
          🚚 {activeDeliveries.length} Entrega{activeDeliveries.length > 1 ? 's' : ''} Activa{activeDeliveries.length > 1 ? 's' : ''}
        </div>
      )}

      {/* Temporary Test Button for Delivery Animation */}
      <button
        onClick={testDeliveryAnimation}
        disabled={testingAnimation}
        style={{
          position: 'absolute',
          top: activeDeliveries.length > 0 ? '60px' : '10px',
          right: '10px',
          zIndex: 1000,
          padding: '10px 16px',
          background: testingAnimation ? '#6c757d' : '#28a745',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          cursor: testingAnimation ? 'not-allowed' : 'pointer',
          fontSize: '14px',
          fontWeight: '600',
          boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}
        title="Test delivery animation (temporary)"
      >
        {testingAnimation ? (
          <>⏳ Probando...</>
        ) : (
          <>
            <img src="/camion.gif" alt="camion" style={{ width: '20px', height: '20px' }} />
            Test
          </>
        )}
      </button>

      {/* Modal de detalles de tienda */}
      {selectedNegocio && (
        <TiendaDetailsModal
          negocio={selectedNegocio}
          onClose={() => setSelectedNegocio(null)}
        />
      )}
    </div>
  );
};

export default MapViewCliente;

