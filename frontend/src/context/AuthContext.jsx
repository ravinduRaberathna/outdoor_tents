import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('spark_air_token');
    if (!token) {
      setCheckingAuth(false);
      return;
    }

    api
      .get('/auth/me')
      .then((res) => setUser(res.data.user))
      .catch(() => {
        localStorage.removeItem('spark_air_token');
        setUser(null);
      })
      .finally(() => setCheckingAuth(false));
  }, []);

  async function login(email, password) {
    const res = await api.post('/auth/login', { email, password });
    localStorage.setItem('spark_air_token', res.data.token);
    setUser(res.data.user);
    return res.data.user;
  }

  async function register(payload) {
    const res = await api.post('/auth/register', payload);
    localStorage.setItem('spark_air_token', res.data.token);
    setUser(res.data.user);
    return res.data.user;
  }

  async function updateProfile(payload) {
    const res = await api.put('/auth/profile', payload);
    setUser(res.data.user);
    return res.data.user;
  }

  function logout() {
    localStorage.removeItem('spark_air_token');
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{ user, checkingAuth, login, register, updateProfile, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
