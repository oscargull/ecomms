import { apiClient } from './baseApi';

export const pagosService = {
  createPayment: (payload) => apiClient.post('/pagos/create', payload),
  verifyPayment: (payload) => apiClient.post('/pagos/verify', payload),
  getPaymentStatus: (paymentId) => apiClient.get(`/pagos/${paymentId}/status`)
};


