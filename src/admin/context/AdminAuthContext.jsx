import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { adminAuthService } from '../services/adminAuthService';
import { ApiError } from '../../services/apiClient';

const AdminAuthContext = createContext(null);

export const AdminAuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check if admin is authenticated on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const data = await adminAuthService.getMe();
        setAdmin(data.admin);
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          setAdmin(null);
        } else {
          setError(err.message);
        }
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, []);

  const login = useCallback(async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminAuthService.login(email, password);
      setAdmin(data.admin);
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await adminAuthService.logout();
    } catch (err) {
      // Ignore logout errors
    } finally {
      setAdmin(null);
    }
  }, []);

  const value = {
    admin,
    loading,
    error,
    isAuthenticated: !!admin,
    login,
    logout,
  };

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
};

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  }
  return context;
};
