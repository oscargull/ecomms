import { apiClient } from './baseApi';

export const pagosService = {
  createPayment: (payload) => apiClient.post('/payments/create', payload),
  verifyPayment: (payload) => apiClient.post('/payments/verify', payload),
  getPaymentStatus: (paymentId) => apiClient.get(`/payments/${paymentId}/status`)
};
