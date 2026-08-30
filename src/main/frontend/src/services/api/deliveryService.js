import { apiClient } from './baseApi';

export const deliveryService = {
  // Endpoints existentes
  startDelivery: (pedidoId) => apiClient.post(`/orders/delivery/${pedidoId}/start`),
  getDeliveryStatus: (pedidoId) => apiClient.get(`/orders/delivery/${pedidoId}/status`),
  planCompraRoute: (compraId) => apiClient.post(`/delivery/purchases/${compraId}/plan`),
  getCompraRoute: (compraId) => apiClient.get(`/delivery/purchases/${compraId}/route`),
  simulateCompraRoute: (compraId) => apiClient.post(`/delivery/purchases/${compraId}/simulate`),
  getActiveDeliveries: () => apiClient.get('/delivery/redis/active'),

  // Endpoints Redis simplificados
  getActiveDeliveriesRedis: () => apiClient.get('/delivery/redis/active'),
  startDeliveryRedis: (deliveryData) => apiClient.post('/delivery/redis/start', deliveryData),
  startDeliveryFromCompra: (compraId, driverId, deliveryId) => {
    const params = new URLSearchParams();
    if (deliveryId) params.append('deliveryId', deliveryId);
    return apiClient.post(`/delivery/redis/start-from-purchase/${compraId}?${params.toString()}`);
  },
  updateDeliveryStatus: (deliveryId, status) => 
    apiClient.put(`/delivery/redis/${deliveryId}/status?status=${status}`),
  completeDelivery: (deliveryId) => 
    apiClient.post(`/delivery/redis/${deliveryId}/complete`),
  getDelivery: (deliveryId) => apiClient.get(`/delivery/redis/${deliveryId}`),
  
  // Endpoint para obtener rutas rankeadas por eficiencia
  getRankedRoutes: (compraId, topK = 3) => 
    apiClient.get(`/delivery/purchases/${compraId}/ranked-routes?topK=${topK}`),
};
