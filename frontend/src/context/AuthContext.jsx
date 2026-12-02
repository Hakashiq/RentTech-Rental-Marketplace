import React, { createContext, useState, useEffect, useContext } from 'react';
import client from '../api/client';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Sync state with local storage on startup
  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = localStorage.getItem('rt_token');
      const storedUser = localStorage.getItem('rt_user');

      if (storedToken && storedUser) {
        try {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));
          
          // Verify & refresh profile with backend
          const response = await client.get('/users/me');
          if (response.data && response.data.success) {
            const freshUser = response.data.data;
            setUser(freshUser);
            localStorage.setItem('rt_user', JSON.stringify(freshUser));
          }
        } catch (error) {
          console.error('Failed to restore auth session:', error);
          // If 401 is thrown, client interceptor will clear localStorage
          setUser(null);
          setToken(null);
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const loginResponse = await client.post('/auth/login', { email, password });
      if (loginResponse.data && loginResponse.data.success) {
        const jwt = loginResponse.data.data.token;
        localStorage.setItem('rt_token', jwt);
        setToken(jwt);

        // Fetch user profile info
        const profileResponse = await client.get('/users/me');
        if (profileResponse.data && profileResponse.data.success) {
          const profileData = profileResponse.data.data;
          localStorage.setItem('rt_user', JSON.stringify(profileData));
          setUser(profileData);
          setLoading(false);
          return { success: true };
        }
      }
      setLoading(false);
      return { success: false, message: 'Invalid server response structure' };
    } catch (error) {
      setLoading(false);
      const message = error.response?.data?.message || 'Login failed. Please check your credentials.';
      return { success: false, message };
    }
  };

  const register = async (fullName, email, password) => {
    setLoading(true);
    try {
      const response = await client.post('/auth/register', { fullName, email, password });
      setLoading(false);
      if (response.data && response.data.success) {
        return { success: true };
      }
      return { success: false, message: 'Registration failed' };
    } catch (error) {
      setLoading(false);
      const message = error.response?.data?.message || 'Registration failed. Email may already be in use.';
      return { success: false, message };
    }
  };

  const logout = async () => {
    try {
      await client.post('/auth/logout');
    } catch (error) {
      console.warn('Backend logout failed, proceeding with local clean:', error);
    } finally {
      localStorage.removeItem('rt_token');
      localStorage.removeItem('rt_user');
      setUser(null);
      setToken(null);
    }
  };

  const refreshUser = async () => {
    const storedToken = localStorage.getItem('rt_token');
    if (!storedToken) return null;
    try {
      const response = await client.get('/users/me');
      if (response.data && response.data.success) {
        const freshUser = response.data.data;
        setUser(freshUser);
        localStorage.setItem('rt_user', JSON.stringify(freshUser));
        return freshUser;
      }
    } catch (error) {
      console.error('Failed to refresh user profile:', error);
    }
    return null;
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, setUser, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
