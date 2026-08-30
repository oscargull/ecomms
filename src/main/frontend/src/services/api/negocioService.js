import { apiClient } from './baseApi';

export const negocioService = {
  getAll: () => apiClient.get('/businesses'),
  getPendientes: () => apiClient.get('/businesses/pending'),
  getById: (negocioId) => apiClient.get(`/businesses/${encodeURIComponent(negocioId)}`),
  getMyNegocio: () => apiClient.get('/businesses/my-business'),
  updateMyConfig: (payload) => apiClient.put('/businesses/my-business/config', payload),
  getClientesForNegocio: (negocioId) => apiClient.get(`/businesses/${encodeURIComponent(negocioId)}/customers`),
  setClienteVip: (negocioId, clienteId, vip) =>
    apiClient.post(`/businesses/${encodeURIComponent(negocioId)}/customers/${encodeURIComponent(clienteId)}/vip`, {
      vip,
    }),
  getEstadisticas: (negocioId) => apiClient.get(`/businesses/${encodeURIComponent(negocioId)}/statistics`),
  getInventoryByNegocio: (negocioId) => apiClient.get(`/businesses/${negocioId}/inventory`),
  getInventoryByNegocioAndEnVentaTrue: (negocioId) => apiClient.get(`/businesses/${negocioId}/inventory/on-sale`),
  setProductosEnVenta: (negocioId, productos) => apiClient.post(`/businesses/${negocioId}/inventory/on-sale`, { products: productos }),
  removeProductoFromVenta: (negocioId, productoId) => apiClient.delete(`/businesses/${negocioId}/inventory/on-sale/${productoId}`),
  setProductoEnOferta: (negocioId, productoId, enOferta, precioRebajado) =>
    apiClient.post(`/businesses/${negocioId}/inventory/offer/${productoId}`, {
      onOffer: enOferta,
      discountedPrice: precioRebajado,
    }),
};
