// Business Context - Simple approach: just fetch user's business from API
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiClient } from '../services/api/baseApi';
import { useAuth } from './AuthContext';

const BusinessContext = createContext(null);

export function BusinessProvider({ children }) {
  const [myBusiness, setMyBusiness] = useState(null);
  const [loading, setLoading] = useState(true);
  const auth = useAuth();

  // Fetch user's business from /my-negocio endpoint
  const loadMyBusiness = useCallback(async () => {
    if (!auth.isAuthenticated || auth.userRole !== 'SELLER') {
      setMyBusiness(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const business = await apiClient.get('/businesses/my-business');
      if (business && business.business_id) {
        setMyBusiness(business);
      } else {
        setMyBusiness(null);
      }
    } catch (error) {
      // 404 means user doesn't have a business yet - that's fine
      if (error.status === 404 || error.response?.status === 404) {
        setMyBusiness(null);
      } else {
        console.error('Failed to load user business:', error);
        setMyBusiness(null);
      }
    } finally {
      setLoading(false);
    }
  }, [auth.isAuthenticated, auth.userRole]);

  // Load business when user is authenticated as VENDEDOR
  useEffect(() => {
    if (auth.isAuthenticated && auth.userRole === 'SELLER' && !auth.loading) {
      loadMyBusiness();
    } else if (!auth.isAuthenticated) {
      // Clear business when user logs out
      setMyBusiness(null);
      setLoading(false);
    } else if (!auth.loading) {
      // User is authenticated but not VENDEDOR
      setMyBusiness(null);
      setLoading(false);
    }
  }, [auth.isAuthenticated, auth.userRole, auth.loading, loadMyBusiness]);

  // After selecting/creating a business, reload from API
  const selectBusiness = async (businessId) => {
    try {
      // Call API to associate business with user
      await apiClient.post('/businesses/select', {
        business_id: businessId
      });
      
      // Reload from /my-negocio endpoint to get the updated business
      await loadMyBusiness();
      
      return { success: true };
    } catch (error) {
      console.error('Failed to select business:', error);
      return { success: false, error: error.message };
    }
  };

  const value = {
    myBusiness, // Renamed from selectedBusiness for clarity
    loading,
    selectBusiness,
    loadMyBusiness,
    hasBusiness: !!myBusiness // Convenience property
  };

  return (
    <BusinessContext.Provider value={value}>
      {children}
    </BusinessContext.Provider>
  );
}

export function useBusiness() {
  const context = useContext(BusinessContext);
  if (!context) {
    throw new Error('useBusiness must be used within BusinessProvider');
  }
  return context;
}

// Backward compatibility alias
export function useSelectedBusiness() {
  const { myBusiness } = useBusiness();
  return myBusiness;
}

