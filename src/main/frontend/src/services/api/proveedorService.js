import { apiClient } from './baseApi';

export const proveedorService = {
  getAll: () => apiClient.get('/suppliers'),
  getById: (id) => apiClient.get(`/suppliers/${id}`),
  create: (proveedorDto) => apiClient.post('/suppliers', proveedorDto),
  update: (id, proveedorDto) => apiClient.put(`/suppliers/${id}`, proveedorDto),
  delete: (id) => apiClient.delete(`/suppliers/${id}`),


  async addProveedorToNegocio(negocioId, proveedorId) {
    return apiClient.post(`/businesses/${negocioId}/suppliers/${proveedorId}`);
  },
  getCatalog: (id, pageSize = 50) => apiClient.get(`/suppliers/${id}/catalog?pageSize=${pageSize}`),

  async getProveedoresByNegocio(negocioId) {
    return apiClient.get(`/suppliers/business/${negocioId}`);
  },
};
