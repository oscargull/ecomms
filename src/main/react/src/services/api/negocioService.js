import { apiClient } from './baseApi';

export const negocioService = {
  getAll: () => apiClient.get('/negocios'),
  getPendientes: () => apiClient.get('/negocios/pendientes'),
  getById: (negocioId) => apiClient.get(`/negocios/${encodeURIComponent(negocioId)}`),
  getMyNegocio: () => apiClient.get('/negocios/my-negocio'),
  updateMyConfig: (payload) => apiClient.put('/negocios/my-negocio/config', payload),
  getClientesForNegocio: (negocioId) => apiClient.get(`/negocios/${encodeURIComponent(negocioId)}/clientes`),
  setClienteVip: (negocioId, clienteId, vip) =>
    apiClient.post(`/negocios/${encodeURIComponent(negocioId)}/clientes/${encodeURIComponent(clienteId)}/vip`, {
      vip,
    }),
  getEstadisticas: (negocioId) => apiClient.get(`/negocios/${encodeURIComponent(negocioId)}/estadisticas`),
  getInventoryByNegocio: (negocioId) => apiClient.get(`/negocios/${negocioId}/inventario`),
  getInventoryByNegocioAndEnVentaTrue: (negocioId) => apiClient.get(`/negocios/${negocioId}/inventario/en-venta`),
  setProductosEnVenta: (negocioId, productos) => apiClient.post(`/negocios/${negocioId}/inventario/en-venta`, { productos }),
  removeProductoFromVenta: (negocioId, productoId) => apiClient.delete(`/negocios/${negocioId}/inventario/en-venta/${productoId}`),
  setProductoEnOferta: (negocioId, productoId, enOferta, precioRebajado) =>
    apiClient.post(`/negocios/${negocioId}/inventario/oferta/${productoId}`, {
      enOferta,
      precioRebajado,
    }),
};