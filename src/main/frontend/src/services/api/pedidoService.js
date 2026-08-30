import { apiClient } from './baseApi';

export const pedidoService = {
  getAll: () => apiClient.get('/orders'),
  getById: (id) => apiClient.get(`/orders/${id}`),
  getWithItems: (id) => apiClient.get(`/orders/${id}/details`),
  create: (pedidoDto) => apiClient.post('/orders', pedidoDto),
  createWithItems: (pedidoDto, items) => 
    apiClient.post('/orders/with-items', { order: pedidoDto, items }),
  update: (id, pedidoDto) => apiClient.put(`/orders/${id}`, pedidoDto),
  delete: (id) => apiClient.delete(`/orders/${id}`),
  getByEstado: (estado) => apiClient.get(`/orders/status/${estado}`),
  getByNegocio: (negocioId) => apiClient.get(`/orders/business/${negocioId}`),
  getByProveedor: (proveedorId) => apiClient.get(`/orders/supplier/${proveedorId}`),
  recibirPedido: (id, items) => apiClient.post(`/orders/${id}/receive`, { items }),
};
