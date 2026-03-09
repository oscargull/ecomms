import { apiClient } from './baseApi';

export const pedidoService = {
  getAll: () => apiClient.get('/pedidos'),
  getById: (id) => apiClient.get(`/pedidos/${id}`),
  getWithItems: (id) => apiClient.get(`/pedidos/${id}/detalles`),
  create: (pedidoDto) => apiClient.post('/pedidos', pedidoDto),
  createWithItems: (pedidoDto, items) => 
    apiClient.post('/pedidos/con-items', { pedido: pedidoDto, items }),
  update: (id, pedidoDto) => apiClient.put(`/pedidos/${id}`, pedidoDto),
  delete: (id) => apiClient.delete(`/pedidos/${id}`),
  getByEstado: (estado) => apiClient.get(`/pedidos/estado/${estado}`),
  getByNegocio: (negocioId) => apiClient.get(`/pedidos/negocio/${negocioId}`),
  getByProveedor: (proveedorId) => apiClient.get(`/pedidos/proveedor/${proveedorId}`),
  recibirPedido: (id, items) => apiClient.post(`/pedidos/${id}/recibir`, { items }),
};

