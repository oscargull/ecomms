// Servicio WebSocket simplificado para entregas
// Los componentes se suscriben directamente
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

let sharedClient = null;

/**
 * Obtiene o crea el cliente WebSocket compartido
 */
function getClient() {
  if (sharedClient && sharedClient.connected) {
    return sharedClient;
  }

  if (!sharedClient) {
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080';
    
    sharedClient = new Client({
      webSocketFactory: () => new SockJS(`${apiUrl}/ws`),
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      onConnect: () => {
        console.log('WebSocket conectado');
      },
      onStompError: (frame) => {
        console.error('Error WebSocket:', frame);
      },
      onWebSocketError: (event) => {
        console.error('Error de conexión WebSocket:', event);
      }
    });

    sharedClient.activate();
  }

  return sharedClient;
}

/**
 * Suscribe a actualizaciones de entregas
 * @param {Function} callback Función que recibe (update) => void
 * @returns {Function} Función para desuscribirse
 */
export function subscribeToDeliveries(callback) {
  const client = getClient();
  let subscription = null;

  const trySubscribe = () => {
    if (client.connected) {
      subscription = client.subscribe('/topic/deliveries', (message) => {
        try {
          const update = JSON.parse(message.body);
          callback(update);
        } catch (error) {
          console.error('Error al procesar mensaje de entrega:', error);
        }
      });
      return true;
    }
    return false;
  };

  // Intentar suscribirse inmediatamente
  if (!trySubscribe()) {
    // Si no está conectado, esperar
    const checkConnection = setInterval(() => {
      if (trySubscribe()) {
        clearInterval(checkConnection);
      }
    }, 100);

    // Limpiar después de 10 segundos si no se conecta
    setTimeout(() => clearInterval(checkConnection), 10000);
  }

  // Retornar función de desuscripción
  return () => {
    if (subscription) {
      subscription.unsubscribe();
      subscription = null;
    }
  };
}

export default {
  subscribeToDeliveries,
  getClient
};

