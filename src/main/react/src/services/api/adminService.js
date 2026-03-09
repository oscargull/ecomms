import { apiClient } from './baseApi';

export const adminService = {
  // ---- Dashboard ----
  getDashboardStats: () => apiClient.get('/admin/dashboard/stats'),
  getDashboardActivity: () => apiClient.get('/admin/dashboard/activity'),
  getDashboardServiceHealth: () => apiClient.get('/admin/dashboard/services-health'),

  // ---- Usuarios ----
  getUsuarios: (params) => apiClient.getWithParams('/admin/usuarios', params || {}),
  createUsuario: (usuario) => apiClient.post('/admin/usuarios', usuario),
  updateUsuario: (id, usuario) => apiClient.put(`/admin/usuarios/${encodeURIComponent(id)}`, usuario),
  deleteUsuario: (id) => apiClient.delete(`/admin/usuarios/${encodeURIComponent(id)}`),

  // ---- Negocios ----
  getNegociosResumen: (params) => apiClient.getWithParams('/admin/negocios', params || {}),
  getNegociosPendientes: () => apiClient.get('/admin/negocios/pendientes'),
  updateNegocioCommission: (negocioId, commissionPercent) =>
    apiClient.patch(`/admin/negocios/${encodeURIComponent(negocioId)}/comision`, {
      commissionPercent,
    }),
  sendNegocioMessage: (negocioId, payload) =>
    apiClient.post(`/admin/negocios/${encodeURIComponent(negocioId)}/message`, payload || {}),
  getNegocioConfig: () => apiClient.get('/admin/negocios/config'),
  updateNegocioConfig: (config) => apiClient.put('/admin/negocios/config', config),
  approveNegocioPendiente: (negocioId) =>
    apiClient.post(`/admin/negocios/pendientes/${encodeURIComponent(negocioId)}/aprobar`, {}),
  rejectNegocioPendiente: (negocioId) =>
    apiClient.post(`/admin/negocios/pendientes/${encodeURIComponent(negocioId)}/rechazar`, {}),

  // ---- IA / ML ----
  getAIConfig: () => apiClient.get('/admin/ai/config'),
  updateAIConfig: (config) => apiClient.put('/admin/ai/config', config),
  updateDataBeautifyingFlag: (enabled) =>
    apiClient.post('/admin/ai/features/data-beautifying', { enabled }),
};


