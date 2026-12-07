import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [tenant, setTenant] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadSession = async () => {
    const token = localStorage.getItem('ht_access_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const res = await api.get('/auth/me');
      setUser(res.data.user);
      setTenant(res.data.tenant);
      setAnnouncements(res.data.announcements || []);
    } catch {
      localStorage.removeItem('ht_access_token');
      localStorage.removeItem('ht_refresh_token');
      setUser(null);
      setTenant(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSession();
  }, []);

  const login = async (identifier, password) => {
    const res = await api.post('/auth/login', { identifier, password });
    localStorage.setItem('ht_access_token', res.data.token);
    localStorage.setItem('ht_refresh_token', res.data.refreshToken);
    setUser(res.data.user);
    setTenant(res.data.tenant);
    await loadSession();
    return res.data;
  };

  const registerMadrassa = async (payload) => {
    const res = await api.post('/auth/register-madrassa', payload);
    return res.data;
  };

  const registerLearner = async (payload) => {
    const res = await api.post('/auth/register-learner', payload);
    localStorage.setItem('ht_access_token', res.data.token);
    localStorage.setItem('ht_refresh_token', res.data.refreshToken);
    setUser(res.data.user);
    setTenant(null);
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem('ht_access_token');
    localStorage.removeItem('ht_refresh_token');
    setUser(null);
    setTenant(null);
    setAnnouncements([]);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        tenant,
        announcements,
        loading,
        login,
        registerMadrassa,
        registerLearner,
        logout,
        refreshSession: loadSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
