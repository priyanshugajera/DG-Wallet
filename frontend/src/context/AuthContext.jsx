import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function restoreSession() {
      try {
        await api.get('/auth/csrf');
        const response = await api.get('/auth/me');
        if (active) setUser(response.data.user);
      } catch {
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    }
    restoreSession();
    return () => { active = false; };
  }, []);

  async function login(identifier, password) {
    await api.get('/auth/csrf');
    const response = await api.post('/auth/login', { identifier, password });
    setUser(response.data.user);
    return response.data;
  }

  async function register(formData) {
    await api.get('/auth/csrf');
    const response = await api.post('/auth/register', formData);
    setUser(response.data.user);
    return response.data;
  }

  async function logout() {
    try { await api.post('/auth/logout'); } finally { setUser(null); }
  }

  const value = useMemo(() => ({ user, loading, login, register, logout, setUser }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider.');
  return value;
}
