import { apiClient } from './baseApi';

export const clienteService = {
  getMyCliente: () => apiClient.get('/customers/my-customer'),

  updateLocation: (clienteId, latitud, longitud, direccionCompleta, ciudad, codigoPostal, pais) => {
    const payload = { 
      latitude: latitud, 
      longitude: longitud
    };
    
    // Add address fields if provided
    if (direccionCompleta) payload.fullAddress = direccionCompleta;
    if (ciudad) payload.city = ciudad;
    if (codigoPostal) payload.postalCode = codigoPostal;
    if (pais) payload.country = pais;
    
    console.log('clienteService.updateLocation payload:', payload);
    
    return apiClient.post(`/customers/${clienteId}/location`, payload);
  },

  // -------- Favoritos (wishlist) --------

  getFavoritos: () => apiClient.get('/customers/favorites'),

  addToFavoritos: (productoId) =>
    apiClient.post(`/customers/favorites/${encodeURIComponent(productoId)}`),

  removeFromFavoritos: (productoId) =>
    apiClient.delete(`/customers/favorites/${encodeURIComponent(productoId)}`),

  isFavorito: (productoId) =>
    apiClient.get(`/customers/favorites/${encodeURIComponent(productoId)}/exists`),

  // -------- Compras / Mis pedidos --------

  getMisCompras: () => apiClient.get('/purchases/my-purchases'),

  getResumenEntrega: (compraId) =>
    apiClient.get(`/purchases/${encodeURIComponent(compraId)}/summary-delivery`),
};
