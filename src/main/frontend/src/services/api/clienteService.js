import { apiClient } from './baseApi';

export const clienteService = {
  getMyCliente: () => apiClient.get('/clientes/my-cliente'),

  updateLocation: (clienteId, latitud, longitud, direccionCompleta, ciudad, codigoPostal, pais) => {
    const payload = { 
      latitud, 
      longitud
    };
    
    // Add address fields if provided
    if (direccionCompleta) payload.direccionCompleta = direccionCompleta;
    if (ciudad) payload.ciudad = ciudad;
    if (codigoPostal) payload.codigoPostal = codigoPostal;
    if (pais) payload.pais = pais;
    
    console.log('clienteService.updateLocation payload:', payload);
    
    return apiClient.post(`/clientes/${clienteId}/localizacion`, payload);
  },

  // -------- Favoritos (wishlist) --------

  getFavoritos: () => apiClient.get('/clientes/favoritos'),

  addToFavoritos: (productoId) =>
    apiClient.post(`/clientes/favoritos/${encodeURIComponent(productoId)}`),

  removeFromFavoritos: (productoId) =>
    apiClient.delete(`/clientes/favoritos/${encodeURIComponent(productoId)}`),

  isFavorito: (productoId) =>
    apiClient.get(`/clientes/favoritos/${encodeURIComponent(productoId)}/exists`),

  // -------- Compras / Mis pedidos --------

  getMisCompras: () => apiClient.get('/compras/mis-compras'),

  getResumenEntrega: (compraId) =>
    apiClient.get(`/compras/${encodeURIComponent(compraId)}/resumen-entrega`),
};

