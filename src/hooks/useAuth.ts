import { useEffect } from 'react';
import { useAuthContext } from '../context/AuthContext';
import { authService, LoginCredentials } from '../services/auth';

export const useAuth = () => {
  const { user, setUser, loading, setLoading, isAuthenticated } = useAuthContext();

  const login = async (credentials: LoginCredentials) => {
    try {
      setLoading(true);
      const response = await authService.login(credentials);
      
      localStorage.setItem('access_token', response.access_token);
      localStorage.setItem('refresh_token', response.refresh_token);
      
      setUser(response.user);
      return response;
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      authService.clearTokens();
      setUser(null);
    }
  };

  const checkAuth = async () => {
    const token = authService.getToken();
    if (token && !user) {
      try {
        const userData = await authService.getCurrentUser();
        setUser(userData);
      } catch (error) {
        console.error('Auth check failed:', error);
        authService.clearTokens();
        setUser(null);
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    checkAuth();
  }, []);

  return { 
    user, 
    login, 
    logout, 
    loading, 
    isAuthenticated,
    checkAuth 
  };
};