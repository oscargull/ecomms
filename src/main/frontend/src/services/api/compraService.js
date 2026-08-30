import { apiClient } from './baseApi';

export const compraService = {
  checkout: (payload) => apiClient.post('/purchases/checkout', payload),
  getItemsByNegocio: (negocioId, { soloPendientes = true } = {}) =>
    apiClient.get(`/purchases/businesses/${negocioId}/items?onlyPending=${soloPendientes}`),
  approveItem: (compraItemId, aprobado = true) =>
    apiClient.post(`/purchases/items/${compraItemId}/approve`, { approved: aprobado }),
};
