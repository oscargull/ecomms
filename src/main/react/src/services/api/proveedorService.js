import { apiClient } from './baseApi';

export const proveedorService = {
  getAll: () => apiClient.get('/proveedores'),
  getById: (id) => apiClient.get(`/proveedores/${id}`),
  create: (proveedorDto) => apiClient.post('/proveedores', proveedorDto),
  update: (id, proveedorDto) => apiClient.put(`/proveedores/${id}`, proveedorDto),
  delete: (id) => apiClient.delete(`/proveedores/${id}`),


  async addProveedorToNegocio(negocioId, proveedorId) {
    return apiClient.post(`/negocios/${negocioId}/proveedores/${proveedorId}`);
  },
  getCatalog: (id, pageSize = 50) => apiClient.get(`/proveedores/${id}/catalogo?pageSize=${pageSize}`),

  async getProveedoresByNegocio(negocioId) {
    return apiClient.get(`/proveedores/negocio/${negocioId}`);
  },
};
