// Componente de mapa en vivo para seguimiento de entregas
import { useState, useEffect, useRef } from 'react';
import DeliveryControls from './DeliveryControls';
import DeliveryList from './DeliveryList';
import DeliveryDetails from './DeliveryDetails';
import MainDeliveryMapLibre from '../../../../components/features/map/MainDeliveryMapLibre';
import { negocioService } from '../../../../services/api/negocioService';
import { deliveryService } from '../../../../services/api/deliveryService';
import { subscribeToDeliveries } from '../../../../services/websocketService';

export default function LiveDeliveryMap() {
    const [deliveries, setDeliveries] = useState([]);
    const [stores, setStores] = useState([]);
    const [storesError, setStoresError] = useState(null);
    const [deliveriesError, setDeliveriesError] = useState(null);
    const [selectedDelivery, setSelectedDelivery] = useState(null);
    const [filters, setFilters] = useState({
        status: 'ALL', // ALL, IN_PROGRESS, COMPLETED, DELAYED
        showRoute: true,
        autoRefresh: true
    });
    const refreshIntervalRef = useRef(null);

    // Carga de todas las tiendas (negocios) para mostrar en el mapa admin
    useEffect(() => {
        const fetchStores = async () => {
            try {
                const response = await negocioService.getAll();
                const negociosData = response?.data || response || [];
                // Normalizar y filtrar negocios con coordenadas válidas
                const normalizedStores = negociosData
                    .map((negocio) => {
                        const lat = negocio?.latitude ?? negocio?.location?.latitude;
                        const lng = negocio?.longitude ?? negocio?.location?.longitude;
                        if (lat == null || lng == null || isNaN(lat) || isNaN(lng)) {
                            return null;
                        }
                        return {
                            id: negocio?.business_id ?? negocio?.businessId ?? negocio?.id,
                            name: negocio?.name || 'Negocio',
                            tipo: negocio?.type,
                            lat: Number(lat),
                            lng: Number(lng),
                        };
                    })
                    .filter(Boolean);

                setStores(normalizedStores);
                setStoresError(null);
                // eslint-disable-next-line no-console
                console.log('[Admin Live Map] Negocios cargados:', normalizedStores.length);
            } catch (error) {
                // eslint-disable-next-line no-console
                console.error('Error al cargar negocios para el mapa admin:', error);
                setStoresError(error?.message || 'No se pudieron cargar las tiendas');
            }
        };

        fetchStores();
    }, []);

    useEffect(() => {
        fetchDeliveries();

        // Suscripción WebSocket para actualizaciones en tiempo real
        console.log('🔌 [LiveDeliveryMap] Iniciando suscripción a entregas...');
        const unsubscribe = subscribeToDeliveries((update) => {
            console.log('📨 [LiveDeliveryMap] Mensaje recibido del canal Redis/WebSocket:', update);
            console.log('📨 [LiveDeliveryMap] Tipo de evento:', update.eventType);
            console.log('📨 [LiveDeliveryMap] Delivery ID:', update.deliveryId);
            console.log('📨 [LiveDeliveryMap] Datos completos:', JSON.stringify(update, null, 2));

            // Validar que la actualización tenga los datos necesarios
            if (!update.eventType || !update.deliveryId) {
                console.warn('⚠️ [LiveDeliveryMap] Actualización inválida - falta eventType o deliveryId:', update);
                return;
            }

            console.log(`✅ [LiveDeliveryMap] Actualización válida - EventType: ${update.eventType}, DeliveryId: ${update.deliveryId}`);

            setDeliveries(prev => {
                console.log(`📊 [LiveDeliveryMap] Estado anterior - ${prev.length} entregas`);
                switch (update.eventType) {
                    case 'DELIVERY_STARTED':
                        console.log('🚀 [LiveDeliveryMap] Nueva entrega iniciada:', update.deliveryId);
                        
                        if (!update.route) {
                            console.warn('⚠️ [LiveDeliveryMap] DELIVERY_STARTED sin ruta:', update);
                            return prev;
                        }

                        const route = update.route;
                        const routeGeometry = route?.metrics?.routeGeometry || [];
                        const waypoints = route?.waypoints || [];
                        
                        console.log('📍 [LiveDeliveryMap] Ruta recibida - Geometry points:', routeGeometry.length);
                        console.log('📍 [LiveDeliveryMap] Waypoints:', waypoints.length);
                        
                        const firstWaypoint = waypoints.find((wp) => wp.type === 'store');
                        const lastWaypoint = waypoints.find((wp) => wp.type === 'destination') || waypoints[waypoints.length - 1];

                        const from = firstWaypoint
                            ? { lat: firstWaypoint.lat, lng: firstWaypoint.lon }
                            : routeGeometry.length > 0
                                ? { lat: routeGeometry[0][0], lng: routeGeometry[0][1] }
                                : null;
                        const to = lastWaypoint
                            ? { lat: lastWaypoint.lat, lng: lastWaypoint.lon }
                            : routeGeometry.length > 0
                                ? {
                                    lat: routeGeometry[routeGeometry.length - 1][0],
                                    lng: routeGeometry[routeGeometry.length - 1][1],
                                }
                                : null;

                        const distance = route?.metrics?.totalDistanceMeters || 0;
                        const durationSeconds =
                            route?.metrics?.simulatedDurationSeconds ||
                            route?.metrics?.totalDurationSeconds ||
                            0;

                        const newDelivery = {
                            id: update.deliveryId,
                            compraId: update.purchaseId,
                            customer: `Cliente ${update.customerId || 'N/A'}`,
                            estado: update.status || 'ACTIVE',
                            progress: 0,
                            estimatedTime: durationSeconds > 0 ? Math.round(durationSeconds / 60) : 0,
                            distanceRemaining: distance / 1000,
                            startTime: update.startTime,
                            lastUpdated: update.lastUpdated,
                            driverId: update.driverId,
                            currentLocation: from || to,
                            customerLocation: to,
                            routeCoordinates: routeGeometry,
                        };
                        
                        // Verificar que no exista ya esta entrega
                        const exists = prev.some(d => d.id === newDelivery.id);
                        if (exists) {
                            console.log('ℹ️ [LiveDeliveryMap] Entrega ya existe, actualizando:', newDelivery.id);
                            return prev.map(d => 
                                d.id === newDelivery.id ? newDelivery : d
                            );
                        }
                        
                        console.log('✅ [LiveDeliveryMap] Nueva entrega agregada:', newDelivery);
                        const updated = [...prev, newDelivery];
                        console.log(`📊 [LiveDeliveryMap] Estado nuevo - ${updated.length} entregas`);
                        return updated;

                    case 'STATUS_UPDATED':
                        console.log('🔄 [LiveDeliveryMap] Estado actualizado:', update.deliveryId, '->', update.status);
                        // Si la ruta cambió, actualizarla
                        if (update.route) {
                            const route = update.route;
                            const routeGeometry = route?.metrics?.routeGeometry || [];
                            const waypoints = route?.waypoints || [];
                            
                            const firstWaypoint = waypoints.find((wp) => wp.type === 'store');
                            const lastWaypoint = waypoints.find((wp) => wp.type === 'destination') || waypoints[waypoints.length - 1];

                            const from = firstWaypoint
                                ? { lat: firstWaypoint.lat, lng: firstWaypoint.lon }
                                : routeGeometry.length > 0
                                    ? { lat: routeGeometry[0][0], lng: routeGeometry[0][1] }
                                    : null;
                            const to = lastWaypoint
                                ? { lat: lastWaypoint.lat, lng: lastWaypoint.lon }
                                : routeGeometry.length > 0
                                    ? {
                                        lat: routeGeometry[routeGeometry.length - 1][0],
                                        lng: routeGeometry[routeGeometry.length - 1][1],
                                    }
                                    : null;

                            const distance = route?.metrics?.totalDistanceMeters || 0;
                            const durationSeconds =
                                route?.metrics?.simulatedDurationSeconds ||
                                route?.metrics?.totalDurationSeconds ||
                                0;

                            const updatedDelivery = {
                                id: update.deliveryId,
                                compraId: update.purchaseId,
                                customer: `Cliente ${update.customerId || 'N/A'}`,
                                estado: update.status || 'ACTIVE',
                                progress: route?.performance?.actualDurationSeconds 
                                    ? (route.performance.actualDurationSeconds / durationSeconds * 100) 
                                    : 0,
                                estimatedTime: durationSeconds > 0 ? Math.round(durationSeconds / 60) : 0,
                                distanceRemaining: distance / 1000,
                                startTime: update.startTime,
                                lastUpdated: update.lastUpdated,
                                driverId: update.driverId,
                                currentLocation: from || to,
                                customerLocation: to,
                                routeCoordinates: routeGeometry,
                            };

                            const updatedDeliveries = prev.map(delivery =>
                                delivery.id === update.deliveryId ? updatedDelivery : delivery
                            );
                            console.log(`📊 [LiveDeliveryMap] Estado después de actualización - ${updatedDeliveries.length} entregas`);
                            return updatedDeliveries;
                        } else {
                            // Solo actualizar estado si no hay ruta
                            const updatedDeliveries = prev.map(delivery =>
                                delivery.id === update.deliveryId
                                    ? {
                                        ...delivery,
                                        estado: update.status,
                                        lastUpdated: update.lastUpdated,
                                    }
                                    : delivery
                            );
                            console.log(`📊 [LiveDeliveryMap] Estado después de actualización - ${updatedDeliveries.length} entregas`);
                            return updatedDeliveries;
                        }

                    case 'DELIVERY_COMPLETED':
                        console.log('✅ [LiveDeliveryMap] Entrega completada:', update.deliveryId);
                        const filtered = prev.filter(delivery => delivery.id !== update.deliveryId);
                        console.log(`📊 [LiveDeliveryMap] Estado después de completar - ${filtered.length} entregas`);
                        if (filtered.length === prev.length) {
                            console.warn('⚠️ [LiveDeliveryMap] La entrega no fue removida - deliveryId no coincide:', update.deliveryId);
                        }
                        return filtered;

                    default:
                        console.log('ℹ️ [LiveDeliveryMap] Tipo de evento desconocido:', update.eventType);
                        return prev;
                }
            });
        });

        return () => {
            if (refreshIntervalRef.current) {
                clearInterval(refreshIntervalRef.current);
            }
            console.log('🔌 [LiveDeliveryMap] Desuscribiéndose de actualizaciones de entregas');
            unsubscribe();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [filters.status]);

    // Obtiene todas las entregas activas desde Redis
    const fetchDeliveries = async () => {
        try {
            console.log('📥 [LiveDeliveryMap] Solicitando entregas activas desde Redis...');
            const activeDeliveries = await deliveryService.getActiveDeliveriesRedis();
            console.log('📥 [LiveDeliveryMap] Entregas Redis recibidas:', activeDeliveries);
            console.log('📥 [LiveDeliveryMap] Número de entregas:', activeDeliveries?.length || 0);

            // Adaptar DeliveryStatus a la estructura esperada por el componente
            const mappedDeliveries = activeDeliveries.map((delivery) => {
                const route = delivery.route;
                const routeGeometry = route?.metrics?.routeGeometry || [];
                const waypoints = route?.waypoints || [];
                
                const firstWaypoint = waypoints.find((wp) => wp.type === 'store');
                const lastWaypoint = waypoints.find((wp) => wp.type === 'destination') || waypoints[waypoints.length - 1];

                const from = firstWaypoint
                    ? { lat: firstWaypoint.lat, lng: firstWaypoint.lon }
                    : routeGeometry.length > 0
                        ? { lat: routeGeometry[0][0], lng: routeGeometry[0][1] }
                        : null;
                const to = lastWaypoint
                    ? { lat: lastWaypoint.lat, lng: lastWaypoint.lon }
                    : routeGeometry.length > 0
                        ? {
                            lat: routeGeometry[routeGeometry.length - 1][0],
                            lng: routeGeometry[routeGeometry.length - 1][1],
                        }
                        : null;

                const distance = route?.metrics?.totalDistanceMeters || 0;
                const durationSeconds =
                    route?.metrics?.simulatedDurationSeconds ||
                    route?.metrics?.totalDurationSeconds ||
                    0;

                return {
                    id: delivery.deliveryId,
                    compraId: delivery.purchaseId,
                    customer: `Cliente ${delivery.customerId || 'N/A'}`,
                    estado: delivery.status || 'ACTIVE',
                    progress: route?.performance?.actualDurationSeconds 
                        ? (route.performance.actualDurationSeconds / durationSeconds * 100) 
                        : 0,
                    estimatedTime: durationSeconds > 0 ? Math.round(durationSeconds / 60) : 0,
                    distanceRemaining: distance / 1000,
                    startTime: delivery.startTime,
                    lastUpdated: delivery.lastUpdated,
                    driverId: delivery.driverId,
                    currentLocation: from || to,
                    customerLocation: to,
                    routeCoordinates: routeGeometry,
                };
            });

            setDeliveries(mappedDeliveries);
            setDeliveriesError(null);
        } catch (error) {
            if (error.status === 403 || error.response?.status === 403) {
                setDeliveries([]);
                setDeliveriesError('Sin permisos para ver entregas activas');
            } else {
                // eslint-disable-next-line no-console
                console.error('Error fetching deliveries:', error);
                setDeliveriesError(error?.message || 'No se pudieron cargar las entregas');
            }
        }
    };


    const filteredDeliveries = deliveries.filter((delivery) => {
        if (filters.status === 'ALL') return true;
        return delivery.estado === filters.status;
    });

    const handleDeliveryClick = (delivery) => {
        setSelectedDelivery(delivery);
    };

    return (
        <div className="live-delivery-container">
            <div className="delivery-sidebar">
                <DeliveryControls
                    filters={filters}
                    onFilterChange={setFilters}
                    deliveryCount={filteredDeliveries.length}
                />

                <DeliveryList
                    deliveries={filteredDeliveries}
                    selectedId={selectedDelivery?.id}
                    onSelect={handleDeliveryClick}
                />

                {selectedDelivery && (
                    <DeliveryDetails
                        delivery={selectedDelivery}
                        onClose={() => setSelectedDelivery(null)}
                    />
                )}
            </div>

            <div className="delivery-map-container">
                <MainDeliveryMapLibre deliveries={filteredDeliveries} stores={stores} />

                {/* Estadísticas superpuestas sobre el mapa */}
                <div className="map-overlay-stats">
                    {/* Diagnóstico rápido de datos para el admin */}
                    <div className="stat-box">
                        <i className="bi bi-shop"></i>
                        <div>
                            <strong>{stores.length}</strong>
                            <small>Tiendas en mapa</small>
                        </div>
                    </div>
                    <div className="stat-box">
                        <i className="bi bi-truck"></i>
                        <div>
                            <strong>{filteredDeliveries.length}</strong>
                            <small>Entregas Activas</small>
                        </div>
                    </div>
                    <div className="stat-box">
                        <i className="bi bi-clock"></i>
                        <div>
                            <strong>
                                {Math.round(
                                    filteredDeliveries.reduce((sum, d) => sum + d.estimatedTime, 0) /
                                    (filteredDeliveries.length || 1)
                                )}
                                m
                            </strong>
                            <small>ETA Promedio</small>
                        </div>
                    </div>
                    <div className="stat-box">
                        <i className="bi bi-speedometer"></i>
                        <div>
                            <strong>
                                {Math.round(
                                    filteredDeliveries.reduce((sum, d) => sum + d.progress, 0) /
                                    (filteredDeliveries.length || 1)
                                )}
                                %
                            </strong>
                            <small>Progreso Promedio</small>
                        </div>
                    </div>
                </div>

                {/* Mensajes de error simples sobre el mapa */}
                {(storesError || deliveriesError) && (
                    <div
                        style={{
                            position: 'absolute',
                            bottom: '10px',
                            left: '10px',
                            zIndex: 10,
                            background: '#fff',
                            borderRadius: 8,
                            padding: '8px 12px',
                            boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                            fontSize: 12,
                            maxWidth: 320,
                        }}
                    >
                        {storesError && <div>Tiendas: {storesError}</div>}
                        {deliveriesError && <div>Entregas: {deliveriesError}</div>}
                    </div>
                )}
            </div>
        </div>
    );
}

