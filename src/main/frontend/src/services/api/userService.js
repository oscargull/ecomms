import { apiClient } from './baseApi';

// Adapted to existing backend endpoints used in the app
// - /api/me
// - /api/user/inventory

export const userService = {
  // Profile of the current user (requires token)
  getMe: () => apiClient.get('/me'),

  // User inventory operations
  getInventory: () => apiClient.get('/user/inventory'),
  addToInventory: (productDto) => apiClient.post('/user/inventory', productDto),
  removeFromInventory: (productoId) => apiClient.delete(`/user/inventory/${productoId}`),
};


