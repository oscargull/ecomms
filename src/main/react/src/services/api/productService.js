import { apiClient, BASE_URL, withAuth } from './baseApi';

// Product service - Updated for OpenFoodFacts API
export const productService = {
  getAll: () => apiClient.get('/productos'),
  getById: (id) => apiClient.get(`/productos/${id}`),
  // Optional helpers aligned to typical filters
  getByCategory: (category) => apiClient.get(`/productos?categoria=${encodeURIComponent(category)}`),
  search: (query) => apiClient.get(`/productos?search=${encodeURIComponent(query)}`),
  create: (productoDto) => apiClient.post('/productos', productoDto),
  delete: (id) => apiClient.delete(`/productos/${id}`),

  // Fetch products from OpenFoodFacts API via backend
  async fetchRandomProducts(count = 20) {
    try {
      const response = await apiClient.get(`/productos/openfoodfacts?pageSize=${count}`);
      return response;
    } catch (error) {
      console.error('Error fetching from OpenFoodFacts:', error);
      throw error;
    }
  },

  async fetchProductosDesdeBD() {
    try {
      const response = await apiClient.get('/productos');
      return response;
    } catch (error) {
      console.error('Error fetching products from base de datos:', error);
      throw error;
    }
  },

  // Fetch all products from OpenFoodFacts API via backend
  async fetchAllProducts(searchTerm = '') {
    try {
      // Limit pageSize para evitar sobrecargar el servicio de embellecimiento
      const response = await apiClient.get(`/productos/openfoodfacts?search=${encodeURIComponent(searchTerm)}&pageSize=20`);
      return response;
    } catch (error) {
      console.error('Error fetching from OpenFoodFacts:', error);
      throw error;
    }
  },

  /**
   * Stream all products from OpenFoodFacts via backend NDJSON endpoint.
   * onProduct(product) is called for cada producto recibido.
   * Accepts optional AbortSignal para cancelar la petición.
   */
  async streamAllProducts({ searchTerm = '', onProduct, signal } = {}) {
    const params = new URLSearchParams();
    if (searchTerm) {
      params.append('search', searchTerm);
    }
    const url = `${BASE_URL}/productos/openfoodfacts/stream?${params.toString()}`;

    // Get auth token from localStorage
    const token = typeof localStorage !== 'undefined' ? localStorage.getItem('token') : null;
    
    // Build headers with auth token if available
    const headers = {
      'Accept': 'application/x-ndjson, application/json;q=0.9, */*;q=0.8'
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    let response;
    try {
      response = await fetch(url, {
        headers,
        credentials: 'include',
        signal
      });
    } catch (error) {
      if (error.name === 'AbortError') {
        return;
      }
      throw error;
    }

    if (!response.ok) {
      const message = await response.text().catch(() => '');
      throw new Error(message || `API Error: ${response.status}`);
    }

    if (!response.body) {
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed) continue;
          try {
            const product = JSON.parse(trimmed);
            onProduct?.(product);
          } catch (err) {
            console.error('Error parsing NDJSON product line:', err, line);
          }
        }
        if (signal?.aborted) {
          return;
        }
      }
    } catch (error) {
      if (error.name === 'AbortError') {
        return;
      }
      throw error;
    }

    const remaining = buffer.trim();
    if (remaining) {
      try {
        const product = JSON.parse(remaining);
        onProduct?.(product);
      } catch (err) {
        console.error('Error parsing remaining NDJSON buffer:', err, remaining);
      }
    }
  },

  // Fetch product by barcode from OpenFoodFacts API via backend
  async fetchProductById(barcode) {
    try {
      const response = await apiClient.get(`/productos/openfoodfacts/${barcode}`);
      return response;
    } catch (error) {
      console.error('Error fetching product from OpenFoodFacts:', error);
      throw error;
    }
  },

  // Fetch products by category from OpenFoodFacts API via backend
  async fetchProductsByCategoria(categoria, pageSize = 20) {
    try {
      const response = await apiClient.get(`/productos/openfoodfacts/categoria/${encodeURIComponent(categoria)}?pageSize=${pageSize}`);
      return response;
    } catch (error) {
      console.error('Error fetching products by category from OpenFoodFacts:', error);
      throw error;
    }
  },

  // Get all categories from OpenFoodFacts API via backend
  async fetchCategories() {
    try {
      const response = await apiClient.get('/productos/openfoodfacts/categorias');
      return response;
    } catch (error) {
      console.error('Error fetching categories from OpenFoodFacts:', error);
      throw error;
    }
  },

  async fetchTiendasDisponibles(codigo) {
    try {
      return await apiClient.get(`/productos/${encodeURIComponent(codigo)}/tiendas`);
    } catch (error) {
      console.error('Error fetching tiendas disponibles:', error);
      throw error;
    }
  },

  // Búsqueda semántica usando embeddings
  async buscarProductosSemanticamente(consulta, limite = 10, umbral = 0.7) {
    try {
      const response = await apiClient.getWithParams('/productos/buscar-embedings', {
        consulta: consulta,
        limite: limite,
        umbral: umbral
      });
      return response;
    } catch (error) {
      console.error('Error en búsqueda semántica:', error);
      throw error;
    }
  },
};
