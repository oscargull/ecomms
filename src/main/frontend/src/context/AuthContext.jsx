// Authentication Context for managing user state
import { createContext, useContext, useState, useEffect } from 'react';
import { apiClient } from '../services/api/baseApi';
import { userService } from '../services/api/userService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState(null);

  // Check if user is logged in on mount
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        const userData = await userService.getMe();
        setUser(userData);
        setIsAuthenticated(true);
        
        // Extract role from user data
        if (userData.roles && userData.roles.length > 0) {
          // Find CLIENTE, VENDEDOR, or ADMIN role
          const role = userData.roles.find(r => {
            const roleName = r.name || r;
            return roleName === 'CLIENTE' || roleName === 'VENDEDOR' || roleName === 'ADMIN';
          });
          if (role) {
            const roleName = role.name || role;
            setUserRole(roleName);
          }
        } else if (userData.role) {
          // Fallback: check if role is directly on userData
          setUserRole(userData.role);
        }
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (username, password) => {
    try {
      const data = await apiClient.post('/login', { username, password });
      localStorage.setItem('token', data.token);
      
      // Fetch user data
      const userData = await userService.getMe();
      setUser(userData);
      setIsAuthenticated(true);
      
      // Extract role
      if (userData.roles && userData.roles.length > 0) {
        const role = userData.roles.find(r => {
          const roleName = r.name || r;
          return roleName === 'CLIENTE' || roleName === 'VENDEDOR' || roleName === 'ADMIN';
        });
        if (role) {
          const roleName = role.name || role;
          setUserRole(roleName);
        }
      } else if (userData.role) {
        // Fallback: check if role is directly on userData
        setUserRole(userData.role);
      }
      
      return { success: true, user: userData };
    } catch (error) {
      console.error('Login failed:', error);
      return { success: false, error: error.message };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setIsAuthenticated(false);
    setUserRole(null);
  };

  const value = {
    user,
    isAuthenticated,
    userRole,
    loading,
    login,
    logout,
    checkAuth
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}

