import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Polyline, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { deliveryService } from '../../services/api/deliveryService';
import { useBusiness } from '../../context/BusinessContext';

// Fix Leaflet icons
delete (L.Icon.Default.prototype)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const storeIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

const destinationIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

const routeColors = ['#007bff', '#28a745', '#ffc107', '#dc3545', '#6f42c1'];

export default function RankedRoutesModal({ compraId, show, onClose, onRouteSelected }) {
  const { myBusiness } = useBusiness();
  const [rankedRoutes, setRankedRoutes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [votes, setVotes] = useState({}); // { routeIndex: [negocioIds] }
  const [selectedRoute, setSelectedRoute] = useState(null);

  useEffect(() => {
    if (show && compraId) {
      loadRankedRoutes();
    }
  }, [show, compraId]);

  const loadRankedRoutes = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await deliveryService.getRankedRoutes(compraId, 3);
      const routes = response?.rankedRoutes || response?.data?.rankedRoutes || [];
      setRankedRoutes(routes);
      
      // Inicializar votos vacíos
      const initialVotes = {};
      routes.forEach((route) => {
        initialVotes[route.routeIndex] = [];
      });
      setVotes(initialVotes);
    } catch (err) {
      setError(err?.message || 'Error al cargar rutas rankeadas');
      console.error('Error loading ranked routes:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleVote = (routeIndex) => {
    if (!myBusiness?.business_id && !myBusiness?.businessId) return;
    
    const negocioId = myBusiness.business_id ?? myBusiness.businessId;
    setVotes((prev) => {
      const newVotes = { ...prev };
      const routeVotes = newVotes[routeIndex] || [];
      
      // Si ya votó, quitar el voto; si no, agregarlo
      if (routeVotes.includes(negocioId)) {
        newVotes[routeIndex] = routeVotes.filter((id) => id !== negocioId);
      } else {
        // Quitar voto de otras rutas
        Object.keys(newVotes).forEach((key) => {
          newVotes[key] = newVotes[key].filter((id) => id !== negocioId);
        });
        // agregar voto a esta ruta
        newVotes[routeIndex] = [...routeVotes, negocioId];
      }
      
      return newVotes;
    });
  };

  const handleConfirmRoute = () => {
    if (!selectedRoute) return;
    
    // Determinar ruta ganadora: la más votada, o en caso de empate, la más eficiente
    const routeVoteCounts = rankedRoutes.map((route) => ({
      route,
      votes: votes[route.routeIndex]?.length || 0,
    }));
    
    // Ordenar por votos (descendente), luego por eficiencia (descendente)
    routeVoteCounts.sort((a, b) => {
      if (a.votes !== b.votes) {
        return b.votes - a.votes; // Más votos primero
      }
      return b.route.efficiencyPercentage - a.route.efficiencyPercentage; // Más eficiente primero
    });
    
    const winner = routeVoteCounts[0]?.route;
    if (winner && onRouteSelected) {
      onRouteSelected(winner);
    }
    onClose();
  };

  // Calcular centro del mapa basado en las rutas
  const getMapCenter = () => {
    if (rankedRoutes.length === 0) return [41.506, -5.74];
    
    const firstRoute = rankedRoutes[0];
    if (firstRoute.geometry && firstRoute.geometry.length > 0) {
      const midPoint = firstRoute.geometry[Math.floor(firstRoute.geometry.length / 2)];
      return [midPoint[1], midPoint[0]]; // [lat, lon]
    }
    return [41.506, -5.74];
  };

  if (!show) return null;

  return (
    <div
      className="modal fade show"
      style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}
      onClick={onClose}
    >
      <div
        className="modal-dialog modal-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Rutas Rankeadas por Eficiencia</h5>
            <button
              type="button"
              className="btn-close"
              onClick={onClose}
            ></button>
          </div>
          <div className="modal-body">
            {loading && (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Cargando...</span>
                </div>
                <p className="mt-2">Cargando rutas rankeadas...</p>
              </div>
            )}

            {error && (
              <div className="alert alert-danger" role="alert">
                {error}
              </div>
            )}

            {!loading && !error && rankedRoutes.length > 0 && (
              <div className="row">
                <div className="col-md-4">
                  <h6 className="mb-3">Rutas Disponibles</h6>
                  <div className="d-flex flex-column gap-2">
                    {rankedRoutes.map((route, idx) => {
                      const routeVotes = votes[route.routeIndex] || [];
                      const hasVoted = myBusiness && routeVotes.includes(
                        myBusiness.business_id ?? myBusiness.businessId
                      );
                      const isSelected = selectedRoute?.routeIndex === route.routeIndex;
                      
                      return (
                        <div
                          key={route.routeIndex}
                          className={`card ${isSelected ? 'border-primary' : ''}`}
                          style={{ cursor: 'pointer' }}
                          onClick={() => setSelectedRoute(route)}
                        >
                          <div className="card-body">
                            <div className="d-flex justify-content-between align-items-start mb-2">
                              <h6 className="mb-0">
                                Ruta #{idx + 1}
                                {idx === 0 && (
                                  <span className="badge bg-success ms-2">Mejor</span>
                                )}
                              </h6>
                              <span
                                className="badge"
                                style={{
                                  backgroundColor: routeColors[idx % routeColors.length],
                                  color: 'white',
                                }}
                              >
                                {route.efficiencyPercentage.toFixed(1)}%
                              </span>
                            </div>
                            <div className="small text-muted mb-2">
                              <div>Duración: {route.durationMinutes.toFixed(1)} min</div>
                              <div>Distancia: {route.distanceKm.toFixed(2)} km</div>
                            </div>
                            <div className="d-flex justify-content-between align-items-center">
                              <small className="text-muted">
                                {routeVotes.length} voto{routeVotes.length !== 1 ? 's' : ''}
                              </small>
                              <button
                                className={`btn btn-sm ${hasVoted ? 'btn-success' : 'btn-outline-secondary'}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleVote(route.routeIndex);
                                }}
                              >
                                {hasVoted ? '✓ Votado' : 'Votar'}
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  
                  <div className="mt-3">
                    <button
                      className="btn btn-primary w-100"
                      onClick={handleConfirmRoute}
                      disabled={!selectedRoute}
                    >
                      Confirmar Ruta Seleccionada
                    </button>
                  </div>
                </div>
                
                <div className="col-md-8">
                  <div style={{ height: '500px', width: '100%' }}>
                    <MapContainer
                      center={getMapCenter()}
                      zoom={13}
                      style={{ height: '100%', width: '100%' }}
                    >
                      <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      />
                      
                      {rankedRoutes.map((route, idx) => {
                        // convertir geometry de [lon, lat] a [lat, lon] para Leaflet
                        const positions = route.geometry?.map((coord) => [coord[1], coord[0]]) || [];
                        const isSelected = selectedRoute?.routeIndex === route.routeIndex;
                        
                        return (
                          <div key={route.routeIndex}>
                            <Polyline
                              positions={positions}
                              color={routeColors[idx % routeColors.length]}
                              weight={isSelected ? 5 : 3}
                              opacity={isSelected ? 0.9 : 0.6}
                            />
                            
                            {/* Marcadores para waypoints */}
                            {route.waypoints?.map((wp, wpIdx) => {
                              const isDestination = wpIdx === route.waypoints.length - 1;
                              return (
                                <Marker
                                  key={wpIdx}
                                  position={[wp.lat, wp.lon]}
                                  icon={isDestination ? destinationIcon : storeIcon}
                                >
                                  <Popup>
                                    {isDestination ? 'Destino' : wp.name || `Tienda ${wpIdx + 1}`}
                                  </Popup>
                                </Marker>
                              );
                            })}
                          </div>
                        );
                      })}
                    </MapContainer>
                  </div>
                </div>
              </div>
            )}

            {!loading && !error && rankedRoutes.length === 0 && (
              <div className="text-center py-5">
                <p className="text-muted">No se encontraron rutas rankeadas</p>
              </div>
            )}
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

