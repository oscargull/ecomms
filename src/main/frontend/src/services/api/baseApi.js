// Base API configuration adapted for Vite and this project
export const BASE_URL = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_URL) || '/api';

export function withAuth(headers = {}) {
  const token = typeof localStorage !== 'undefined' ? localStorage.getItem('token') : null;
  return token ? { ...headers, Authorization: `Bearer ${token}` } : headers;
}

export const apiClient = {
  async get(endpoint) {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      headers: withAuth({ 'Accept': 'application/json' })
    });
    if (!response.ok) {
      let message = '';
      try {
        const errorData = await response.json();
        // Preferimos el mensaje detallado del backend si existe
        message = errorData.message || errorData.error || JSON.stringify(errorData);
      } catch {
        message = await response.text().catch(() => '');
      }
      const error = new Error(message || `API Error: ${response.status}`);
      error.response = response;
      error.status = response.status;
      throw error;
    }
    return response.json();
  },

  async getWithParams(endpoint, params = {}) {
    // Build URL with query parameters
    let url = `${BASE_URL}${endpoint}`;
    const queryParams = new URLSearchParams();
    Object.keys(params).forEach(key => {
      if (params[key] !== null && params[key] !== undefined) {
        queryParams.append(key, params[key]);
      }
    });
    const queryString = queryParams.toString();
    if (queryString) {
      url += `?${queryString}`;
    }
    
    const response = await fetch(url, {
      headers: withAuth({ 'Accept': 'application/json' })
    });
    if (!response.ok) {
      let message = '';
      try {
        const errorData = await response.json();
        // Preferimos el mensaje detallado del backend si existe
        message = errorData.message || errorData.error || JSON.stringify(errorData);
      } catch {
        message = await response.text().catch(() => '');
      }
      const error = new Error(message || `API Error: ${response.status}`);
      error.response = response;
      error.status = response.status;
      throw error;
    }
    return response.json();
  },

  async post(endpoint, data) {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method: 'POST',
      headers: withAuth({
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }),
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      let message = '';
      try {
        const errorData = await response.json();
        // Preferimos el mensaje detallado del backend si existe
        message = errorData.message || errorData.error || JSON.stringify(errorData);
      } catch {
        message = await response.text().catch(() => '');
      }
      const error = new Error(message || `API Error: ${response.status}`);
      error.response = response;
      error.status = response.status;
      throw error;
    }
    return response.json();
  },

  async put(endpoint, data) {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method: 'PUT',
      headers: withAuth({
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }),
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      let message = '';
      try {
        const errorData = await response.json();
        message = errorData.message || errorData.error || JSON.stringify(errorData);
      } catch {
        message = await response.text().catch(() => '');
      }
      const error = new Error(message || `API Error: ${response.status}`);
      error.response = response;
      error.status = response.status;
      throw error;
    }
    return response.json();
  },

  async patch(endpoint, data) {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method: 'PATCH',
      headers: withAuth({
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }),
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      let message = '';
      try {
        const errorData = await response.json();
        message = errorData.message || errorData.error || JSON.stringify(errorData);
      } catch {
        message = await response.text().catch(() => '');
      }
      const error = new Error(message || `API Error: ${response.status}`);
      error.response = response;
      error.status = response.status;
      throw error;
    }
    // Algunos endpoints PATCH pueden devolver 204 o cuerpo vacío
    try {
      return await response.json();
    } catch {
      return true;
    }
  },

  async delete(endpoint) {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method: 'DELETE',
      headers: withAuth({ 'Accept': 'application/json' })
    });
    if (!response.ok) {
      const message = await response.text().catch(() => '');
      throw new Error(`API Error: ${response.status}${message ? ` - ${message}` : ''}`);
    }
    // Some DELETE endpoints return empty body
    try { return await response.json(); } catch { return true; }
  }
};


