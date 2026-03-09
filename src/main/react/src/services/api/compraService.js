import { apiClient } from './baseApi';

export const compraService = {
  checkout: (payload) => apiClient.post('/compras/checkout', payload),
  getItemsByNegocio: (negocioId, { soloPendientes = true } = {}) =>
    apiClient.get(`/compras/negocios/${negocioId}/items?soloPendientes=${soloPendientes}`),
  approveItem: (compraItemId, aprobado = true) =>
    apiClient.post(`/compras/items/${compraItemId}/aprobar`, { aprobado }),
};


