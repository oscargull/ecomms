import { apiClient } from './baseApi';

export const adminService = {
  // ---- Dashboard ----
  getDashboardStats: () => apiClient.get('/admin/dashboard/stats'),
  getDashboardActivity: () => apiClient.get('/admin/dashboard/activity'),
  getDashboardServiceHealth: () => apiClient.get('/admin/dashboard/services-health'),

  // ---- Usuarios ----
  getUsuarios: (params) => apiClient.getWithParams('/admin/users', params || {}),
  createUsuario: (usuario) => apiClient.post('/admin/users', usuario),
  updateUsuario: (id, usuario) => apiClient.put(`/admin/users/${encodeURIComponent(id)}`, usuario),
  deleteUsuario: (id) => apiClient.delete(`/admin/users/${encodeURIComponent(id)}`),

  // ---- Negocios ----
  getNegociosResumen: (params) => apiClient.getWithParams('/admin/businesses', params || {}),
  getNegociosPendientes: () => apiClient.get('/admin/businesses/pending'),
  updateNegocioCommission: (negocioId, commissionPercent) =>
    apiClient.patch(`/admin/businesses/${encodeURIComponent(negocioId)}/commission`, {
      commissionPercent,
    }),
  sendNegocioMessage: (negocioId, payload) =>
    apiClient.post(`/admin/businesses/${encodeURIComponent(negocioId)}/message`, payload || {}),
  getNegocioConfig: () => apiClient.get('/admin/businesses/config'),
  updateNegocioConfig: (config) => apiClient.put('/admin/businesses/config', config),
  approveNegocioPendiente: (negocioId) =>
    apiClient.post(`/admin/businesses/pending/${encodeURIComponent(negocioId)}/approve`, {}),
  rejectNegocioPendiente: (negocioId) =>
    apiClient.post(`/admin/businesses/pending/${encodeURIComponent(negocioId)}/reject`, {}),

  // ---- IA / ML ----
  getAIConfig: () => apiClient.get('/admin/ai/config'),
  updateAIConfig: (config) => apiClient.put('/admin/ai/config', config),
  updateDataBeautifyingFlag: (enabled) =>
    apiClient.post('/admin/ai/features/data-beautifying', { enabled }),
};
