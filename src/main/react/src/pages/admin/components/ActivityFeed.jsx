// Componente para mostrar el feed de actividad reciente en tiempo real
import { useState, useEffect, useRef } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { adminService } from '../../../services/api/adminService';

// Función auxiliar para formatear tiempo relativo
function formatRelativeTime(timestamp) {
    if (!timestamp) return 'Ahora';
    
    try {
        const eventTime = new Date(timestamp);
        const now = new Date();
        const diffMs = now - eventTime;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Ahora';
        if (diffMins < 60) return `Hace ${diffMins} min`;
        if (diffHours < 24) return `Hace ${diffHours} hora${diffHours > 1 ? 's' : ''}`;
        return `Hace ${diffDays} día${diffDays > 1 ? 's' : ''}`;
    } catch (e) {
        return 'Reciente';
    }
}

// Función para convertir evento del servidor a formato de actividad
function mapEventToActivity(event) {
    const { type, data, timestamp } = event;
    
    // Mapeo de tipos de evento a iconos y acciones
    const eventMappings = {
        'USER_LOGIN': {
            icon: 'person-check',
            type: 'user',
            action: 'inició sesión',
            user: data?.username || data?.userId || 'Usuario'
        },
        'USER_REGISTERED': {
            icon: 'person-plus',
            type: 'user',
            action: 'se registró',
            user: data?.username || data?.userId || 'Usuario'
        },
        'COMPRA_CREATED': {
            icon: 'cart-check',
            type: 'order',
            action: 'realizó un pedido',
            user: data?.clienteName || 'Cliente'
        },
        'ORDER_CREATED': {
            icon: 'cart-check',
            type: 'order',
            action: `realizó un pedido a proveedor (€${data?.amount?.toFixed(2) || '0.00'})`,
            user: data?.negocioName || 'Negocio'
        },
        'ORDER_DELIVERED': {
            icon: 'truck',
            type: 'delivery',
            action: 'entregado',
            user: `Pedido #${data?.orderId || 'N/A'}`
        },
        'BUSINESS_PENDING': {
            icon: 'shop',
            type: 'business',
            action: 'pendiente de aprobación',
            user: data?.businessName || 'Nuevo Negocio'
        },
        'BUSINESS_APPROVED': {
            icon: 'check-circle',
            type: 'business',
            action: 'fue aprobado',
            user: data?.businessName || 'Negocio'
        },
        'ERROR': {
            icon: 'exclamation-triangle',
            type: 'error',
            action: `error en ${data?.service || 'servicio'}`,
            user: data?.error || 'Error desconocido'
        }
    };

    const mapping = eventMappings[type];
    
    // Si no hay mapeo para este tipo de evento, retornar null para no mostrarlo
    if (!mapping) {
        console.warn('Tipo de evento desconocido:', type);
        return null;
    }

    return {
        ...mapping,
        time: formatRelativeTime(timestamp),
        timestamp: timestamp,
        rawData: data
    };
}

export default function ActivityFeed() {
    const [activities, setActivities] = useState([]);
    const [connected, setConnected] = useState(false);
    const clientRef = useRef(null);

    useEffect(() => {
        let cancelled = false;

        // Cargar actividad inicial desde API
        const loadInitialActivity = async () => {
            try {
                const data = await adminService.getDashboardActivity();
                if (!cancelled && Array.isArray(data) && data.length > 0) {
                    // Mapear eventos de Redis a formato de actividad y filtrar nulos
                    // Limitar a los últimos 20 eventos
                    const mappedActivities = data
                        .map(event => mapEventToActivity(event))
                        .filter(activity => activity !== null)
                        .slice(0, 20);
                    setActivities(mappedActivities);
                }
            } catch (e) {
                console.warn('No se pudo cargar actividad inicial', e);
            }
        };

        loadInitialActivity();

        // Configurar conexión WebSocket para tiempo real
        const client = new Client({
            webSocketFactory: () => {
                // Obtener la URL base del API desde las variables de entorno o usar localhost por defecto
                const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080';
                return new SockJS(`${apiUrl}/ws`);
            },
            reconnectDelay: 5000,
            heartbeatIncoming: 4000,
            heartbeatOutgoing: 4000,
            onConnect: () => {
                console.log('WebSocket conectado al dashboard');
                setConnected(true);

                // Suscribirse al topic del dashboard
                client.subscribe('/topic/dashboard', (message) => {
                    try {
                        const event = JSON.parse(message.body);
                        
                        // Convertir evento a formato de actividad
                        const activity = mapEventToActivity(event);
                        
                        // Solo agregar si el evento fue mapeado correctamente
                        if (activity) {
                            // Agregar al inicio de la lista (máximo 20 actividades)
                            setActivities(prev => {
                                const updated = [activity, ...prev];
                                return updated.slice(0, 20);
                            });
                        }
                    } catch (e) {
                        console.error('Error al procesar mensaje WebSocket', e);
                    }
                });
            },
            onDisconnect: () => {
                console.log('WebSocket desconectado del dashboard');
                setConnected(false);
            },
            onStompError: (frame) => {
                console.error('Error STOMP:', frame);
                setConnected(false);
            },
            onWebSocketError: (event) => {
                console.error('Error WebSocket:', event);
                setConnected(false);
            }
        });

        clientRef.current = client;
        client.activate();

        return () => {
            cancelled = true;
            if (clientRef.current) {
                clientRef.current.deactivate();
            }
        };
    }, []);

    return (
        <div className="activity-feed-card">
            <div className="card-header d-flex justify-content-between align-items-center">
                <h5><i className="bi bi-activity me-2"></i>Actividad Reciente</h5>
                <div className="d-flex align-items-center gap-2">
                    <span 
                        className={`badge ${connected ? 'bg-success' : 'bg-secondary'}`}
                        title={connected ? 'Conectado en tiempo real' : 'Desconectado'}
                    >
                        <i className={`bi bi-${connected ? 'wifi' : 'wifi-off'} me-1`}></i>
                        {connected ? 'En vivo' : 'Offline'}
                    </span>
                </div>
            </div>
            <div className="activity-list">
                {activities.length === 0 ? (
                    <div className="text-center text-muted py-4">
                        <i className="bi bi-inbox fs-4 d-block mb-2"></i>
                        <p className="mb-0">No hay actividad reciente</p>
                    </div>
                ) : (
                    activities.map((activity, idx) => (
                        <div key={idx} className="activity-item">
                            <div className={`activity-icon ${activity.type}`}>
                                <i className={`bi bi-${activity.icon}`}></i>
                            </div>
                            <div className="activity-content">
                                <p>
                                    <strong>{activity.user}</strong> {activity.action}
                                </p>
                                <small className="text-muted">{activity.time}</small>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

