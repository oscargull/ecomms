import { useState, useRef, useEffect } from 'react';
import { MapContainer, Marker, Popup, TileLayer, useMapEvents, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-routing-machine/dist/leaflet-routing-machine.css';
import './Map.css';
import POIDetails from './POIDetails';

delete (L.Icon.Default.prototype)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const deliveryIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTUgMTdDNi4xMDQ1NyAxNyA3IDE2LjEwNDYgNyAxNUM3IDEzLjg5NTQgNi4xMDQ1NyAxMyA1IDEzQzMuODk1NDMgMTMgMyAxMy44OTU0IDMgMTVDMyAxNi4xMDQ2IDMuODk1NDMgMTcgNSAxN1pNNSAxN1YxMUgxOU0xOSAxN0gyMU0xOSAxN0gyMU0xOSAxN0MyMC4xMDQ2IDE3IDIxIDE2LjEwNDYgMjEgMTVDMjEgMTMuODk1NCAyMC4xMDQ2IDEzIDE5IDEzQzE3Ljg5NTQgMTMgMTcgMTMuODk1NCAxNyAxNUMxNyAxNi4xMDQ2IDE3Ljg5NTQgMTcgMTkgMTdaTTUgMTdWNUgxOVYxN00xOSAxN0g1IiBzdHJva2U9IiNmZmYiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+Cjwvc3ZnPgo=',
  iconSize: [30, 30],
  iconAnchor: [15, 15],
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

function DeliveryAnimation({ route, isActive }) {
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
    // Nota: queremos que la animación termine exactamente cuando termina el pedido simulado.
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

  return (
    <>
      <Polyline
        positions={route.routeCoordinates}
        color="#007bff"
        weight={4}
        opacity={0.7}
      />
      <Marker position={currentPosition} icon={deliveryIcon}>
        <Popup>
          <div style={{ textAlign: 'center' }}>
            <strong>🚚 En camino</strong>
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

// Removed AutoOpenMarker; using standalone Popup for POI to avoid default marker icon

const Map = () => {
  const [selectedPOI, setSelectedPOI] = useState(null);
  const [poiDetails, setPoiDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [deliveryRoute, setDeliveryRoute] = useState(null);
  const [isDeliveryActive, setIsDeliveryActive] = useState(false);
  const [startPoint, setStartPoint] = useState(null);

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

  useEffect(() => {
    const handlePedidoCreated = async (e) => {
      console.log('pedidoCreated event received:', e.detail);
      const { origen, destino } = e.detail || {};
      if (!origen || !destino) {
        console.error('Invalid pedido data: missing origen or destino', { origen, destino });
        return;
      }
      const from = [origen.lat, origen.lng];
      const to = [destino.lat, destino.lng];
      console.log('Starting delivery simulation from', from, 'to', to);
      setIsDeliveryActive(false);
      const route = await calculateRoute(from, to);
      if (route) {
        console.log('Route calculated successfully:', route);
        setStartPoint(from);
        setDeliveryRoute(route);
        setIsDeliveryActive(true);
      } else {
        console.error('Failed to calculate route');
      }
    };

    window.addEventListener('pedidoCreated', handlePedidoCreated);
    return () => {
      window.removeEventListener('pedidoCreated', handlePedidoCreated);
    };
  }, []);

  return (
    <div style={{ position: 'relative', height: '100vh', width: '100%' }}>
      <MapContainer
        center={[41.506, -5.74]}
        zoom={16}
        style={{ height: '100vh', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapClickHandler 
          onMapClick={detectPOI} 
          hasActivePopup={!!(selectedPOI && poiDetails)} 
          onDismiss={() => { setSelectedPOI(null); setPoiDetails(null); }}
        />
        {startPoint && (
          <Marker position={startPoint}>
            <Popup>
              <div style={{ textAlign: 'center' }}>
                <strong>🏠 Punto de partida</strong>
                <br />
                Centro de distribución
              </div>
            </Popup>
          </Marker>
        )}
        {selectedPOI && poiDetails && (
          <Popup position={[selectedPOI.lat, selectedPOI.lng]} key={`${selectedPOI.lat},${selectedPOI.lng}`}>
            <POIDetails poi={poiDetails} />
          </Popup>
        )}
        <DeliveryAnimation route={deliveryRoute} isActive={isDeliveryActive} />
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
          🔍 Detectando negocio...
        </div>
      )}
    </div>
  );
};

export default Map;


