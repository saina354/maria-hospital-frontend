import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('mh_token');
    const saved = localStorage.getItem('mh_user');
    if (token && saved) {
      setUser(JSON.parse(saved));
      authAPI.getMe().then(r => { setUser(r.data.user); localStorage.setItem('mh_user', JSON.stringify(r.data.user)); }).catch(() => { localStorage.removeItem('mh_token'); localStorage.removeItem('mh_user'); setUser(null); }).finally(() => setLoading(false));
    } else { setLoading(false); }
  }, []);

  const login = async (email, password) => {
    const res = await authAPI.login({ email, password });
    localStorage.setItem('mh_token', res.data.token);
    localStorage.setItem('mh_user', JSON.stringify(res.data.user));
    setUser(res.data.user);
    return res.data.user;
  };

  const register = async (data) => {
    const res = await authAPI.register(data);
    localStorage.setItem('mh_token', res.data.token);
    localStorage.setItem('mh_user', JSON.stringify(res.data.user));
    setUser(res.data.user);
    return res.data.user;
  };

  const logout = () => {
    localStorage.removeItem('mh_token');
    localStorage.removeItem('mh_user');
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, loading, login, logout, register, setUser }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
