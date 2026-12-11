import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchMe = async () => {
    try {
      const token = localStorage.getItem('cargoflow_token');
      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }
      const res = await api.get('/auth/me');
      setUser(res.data.data.user);
    } catch {
      setUser(null);
      localStorage.removeItem('cargoflow_token');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMe();
  }, []);

  const login = async (credentials) => {
    const res = await api.post('/auth/login', credentials);
    const { user: loggedUser, token } = res.data.data;
    localStorage.setItem('cargoflow_token', token);
    setUser(loggedUser);
    return loggedUser;
  };

  const customerLogin = async (credentials) => {
    const res = await api.post('/auth/customer/login', credentials);
    const { user: loggedUser, token } = res.data.data;
    localStorage.setItem('cargoflow_token', token);
    setUser(loggedUser);
    return loggedUser;
  };

  const adminLogin = async (credentials) => {
    const res = await api.post('/auth/admin/login', credentials);
    const { user: loggedUser, token } = res.data.data;
    localStorage.setItem('cargoflow_token', token);
    setUser(loggedUser);
    return loggedUser;
  };

  const register = async (payload) => {
    const res = await api.post('/auth/register', payload);
    const { user: newUser, token } = res.data.data;
    localStorage.setItem('cargoflow_token', token);
    setUser(newUser);
    return newUser;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // ignore
    } finally {
      localStorage.removeItem('cargoflow_token');
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, customerLogin, adminLogin, register, logout, refreshUser: fetchMe }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
