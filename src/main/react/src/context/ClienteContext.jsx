// contexto de cliente - maneja perfil de cliente, carrito y vistas
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { clienteService } from '../services/api/clienteService';
import { useAuth } from './AuthContext';

const ClienteContext = createContext(null);

// función auxiliar para resolver el ID del producto
const resolveProductId = (product) => {
  if (!product || typeof product !== 'object') {
    return null;
  }
  return (
    product.id ??
    product.productoId ??
    product.codigo ??
    product.code ??
    product.barcode ??
    null
  );
};

const CARRITO_STORAGE_KEY = 'userCarrito';

const getStoredCarrito = () => {
  if (typeof window === 'undefined') {
    return [];
  }
  try {
    const raw =
      window.localStorage?.getItem(CARRITO_STORAGE_KEY) ??
      window.sessionStorage?.getItem(CARRITO_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error('Error parsing stored carrito:', error);
    return [];
  }
};

export function ClienteProvider({ children }) {
  // estado del perfil de cliente
  const [myCliente, setMyCliente] = useState(null);
  const [loading, setLoading] = useState(true);
  const auth = useAuth();

  // estado del carrito
  const [carritoItems, setCarritoItems] = useState([]);

  // estado de vista
  const [currentView, setCurrentView] = useState(() => {
    return localStorage.getItem('preferredView') || 'map';
  });

  // carga carrito desde almacenamiento al montar
  useEffect(() => {
    setCarritoItems(getStoredCarrito());
  }, []);

  // guarda carrito en localStorage cuando cambia
  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
    try {
      window.localStorage?.setItem(CARRITO_STORAGE_KEY, JSON.stringify(carritoItems));
    } catch (error) {
      console.error('Error persisting carrito:', error);
    }
  }, [carritoItems]);

  // guarda preferencia de vista en localStorage cuando cambia
  useEffect(() => {
    localStorage.setItem('preferredView', currentView);
  }, [currentView]);

  // obtiene cliente del usuario desde endpoint /my-cliente
  const loadMyCliente = useCallback(async () => {
    if (!auth.isAuthenticated || auth.userRole !== 'CLIENTE') {
      setMyCliente(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const response = await clienteService.getMyCliente();
      const cliente = response?.data || response;
      if (cliente && (cliente.cliente_id || cliente.clienteId)) {
        setMyCliente(cliente);
      } else {
        setMyCliente(null);
      }
    } catch (error) {
      // 404 significa que el usuario aún no tiene perfil de cliente - está bien
      if (error.status === 404 || error.response?.status === 404) {
        setMyCliente(null);
      } else {
        console.error('Failed to load user cliente:', error);
        setMyCliente(null);
      }
    } finally {
      setLoading(false);
    }
  }, [auth.isAuthenticated, auth.userRole]);

  // carga cliente cuando el usuario está autenticado como CLIENTE
  useEffect(() => {
    if (auth.isAuthenticated && auth.userRole === 'CLIENTE' && !auth.loading) {
      loadMyCliente();
    } else if (!auth.isAuthenticated) {
      // limpia cliente cuando el usuario cierra sesión
      setMyCliente(null);
      setLoading(false);
      // limpia carrito al cerrar sesión
      setCarritoItems([]);
    } else if (!auth.loading) {
      // usuario está autenticado pero no es CLIENTE
      setMyCliente(null);
      setLoading(false);
    }
  }, [auth.isAuthenticated, auth.userRole, auth.loading, loadMyCliente]);

  // funciones del carrito
  const addToCarrito = (product) => {
    setCarritoItems((prev) => {
      const productId = resolveProductId(product);

      if (productId !== null) {
        const existingIndex = prev.findIndex(
          (item) => resolveProductId(item) === productId
        );

        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: (updated[existingIndex].quantity || 1) + 1
          };
          return updated;
        }
      }

      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCarrito = (productOrId) => {
    const identifier =
      typeof productOrId === 'object' ? resolveProductId(productOrId) : productOrId;

    setCarritoItems((prev) => {
      if (identifier !== null && identifier !== undefined) {
        return prev.filter((item) => resolveProductId(item) !== identifier);
      }

      if (typeof productOrId === 'object' && productOrId !== null) {
        return prev.filter((item) => item !== productOrId);
      }

      return prev;
    });
  };

  const updateCarritoQuantity = (productOrId, quantity) => {
    if (quantity <= 0) {
      removeFromCarrito(productOrId);
      return;
    }
    const identifier =
      typeof productOrId === 'object' ? resolveProductId(productOrId) : productOrId;

    setCarritoItems((prev) =>
      prev.map((item) => {
        if (identifier !== null && identifier !== undefined) {
          return resolveProductId(item) === identifier ? { ...item, quantity } : item;
        }
        return item === productOrId ? { ...item, quantity } : item;
      })
    );
  };

  const clearCarrito = () => {
    setCarritoItems([]);
  };

  const getCarritoItemCount = () => {
    return carritoItems.reduce((total, item) => total + (item.quantity || 1), 0);
  };

  const getCarritoTotal = () => {
    // TODO: Calcular total real con precios de productos
    return 0;
  };

  // funciones de vista
  const toggleView = () => {
    setCurrentView(prev => {
      if (prev === 'map') {
        return 'catalogo';
      }
      return 'map';
    });
  };

  const setView = (view) => {
    if (view === 'map' || view === 'dashboard' || view === 'catalogo') {
      setCurrentView(view);
    }
  };

  const value = {
    // perfil de cliente
    myCliente,
    loading,
    loadMyCliente,
    hasCliente: !!myCliente,
    clienteId: myCliente?.cliente_id ?? myCliente?.clienteId ?? null,
    
    // carrito
    carritoItems,
    addToCarrito,
    removeFromCarrito,
    updateCarritoQuantity,
    clearCarrito,
    getCarritoItemCount,
    getCarritoTotal,
    
    // vista
    currentView,
    toggleView,
    setView
  };

  return (
    <ClienteContext.Provider value={value}>
      {children}
    </ClienteContext.Provider>
  );
}

export function useCliente() {
  const context = useContext(ClienteContext);
  if (!context) {
    throw new Error('useCliente must be used within ClienteProvider');
  }
  return context;
}
