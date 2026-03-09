// Context para manejar notificaciones toast en tiempo real
import { createContext, useContext, useState, useEffect, useRef } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { useAuth } from './AuthContext';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);
    const { user, isAuthenticated } = useAuth();
    const clientRef = useRef(null);

    useEffect(() => {
        // Solo conectar si el usuario está autenticado
        if (!isAuthenticated || !user) {
            return;
        }

        const username = user.username || user.nombre || 'unknown';

        // Configurar cliente WebSocket
        const client = new Client({
            webSocketFactory: () => {
                const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080';
                return new SockJS(`${apiUrl}/ws`);
            },
            reconnectDelay: 5000,
            heartbeatIncoming: 4000,
            heartbeatOutgoing: 4000,
            onConnect: () => {
                console.log('Toast WebSocket conectado');

                // Suscribirse a toasts específicos del usuario
                client.subscribe(`/user/${username}/queue/toasts`, (message) => {
                    try {
                        const toast = JSON.parse(message.body);
                        addToast(toast);
                    } catch (e) {
                        console.error('Error al procesar toast del usuario', e);
                    }
                });

                // Suscribirse a toasts broadcast de admin (si el usuario es admin)
                if (user.roles?.some(r => (r.name || r) === 'ADMIN')) {
                    client.subscribe('/topic/admin/toasts', (message) => {
                        try {
                            const toast = JSON.parse(message.body);
                            addToast(toast);
                        } catch (e) {
                            console.error('Error al procesar toast de admin', e);
                        }
                    });
                }
            },
            onDisconnect: () => {
                console.log('Toast WebSocket desconectado');
            },
            onStompError: (frame) => {
                console.error('Error STOMP en toast:', frame);
            },
            onWebSocketError: (event) => {
                console.error('Error WebSocket en toast:', event);
            }
        });

        clientRef.current = client;
        client.activate();

        return () => {
            if (clientRef.current) {
                clientRef.current.deactivate();
            }
        };
    }, [isAuthenticated, user]);

    const addToast = (toast) => {
        const id = Date.now() + Math.random();
        const newToast = { ...toast, id };
        
        setToasts(prev => [...prev, newToast]);

        // Auto-remover después de la duración
        const duration = toast.duration || 3000;
        setTimeout(() => {
            removeToast(newToast.id);
        }, duration);
    };

    const removeToast = (id) => {
        setToasts(prev => prev.filter(toast => toast.id !== id));
    };

    const showToast = (message, type = 'info', duration = 3000) => {
        addToast({ message, type, duration, timestamp: Date.now() });
    };

    const value = {
        toasts,
        addToast,
        removeToast,
        showToast,
        success: (message, duration) => showToast(message, 'success', duration),
        error: (message, duration) => showToast(message, 'error', duration),
        warning: (message, duration) => showToast(message, 'warning', duration),
        info: (message, duration) => showToast(message, 'info', duration)
    };

    return (
        <ToastContext.Provider value={value}>
            {children}
        </ToastContext.Provider>
    );
}

export function useToast() {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('useToast must be used within ToastProvider');
    }
    return context;
}

