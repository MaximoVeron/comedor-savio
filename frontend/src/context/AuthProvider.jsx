// context/AuthProvider.jsx

import { useEffect, useState } from 'react';
import { AuthContext } from './AuthContext';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const API_BASE_URL = 'http://localhost:3000/api';

  const checkAuth = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/profile`, {
        credentials: 'include',
      });

      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch (error) {
      console.error('Error verificando autenticación:', error);
      setUser(null);
    }

    setLoading(false);
  };

  const login = async (email, password) => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (res.ok) {
        if (data.token) {
          localStorage.setItem('token', data.token);
        }
        await checkAuth(); // Refresh user data
        return { ok: true, message: data.message };
      } else {
        return { ok: false, message: data.message || 'Error en login' };
      }
    } catch (error) {
      console.error('Error en login:', error);
      return { ok: false, message: 'Error en el servidor' };
    }
  };

  const register = async (fullName, email, password) => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ fullName, email, password }),
      });

      const data = await res.json();

      if (res.ok) {
        return { ok: true, message: data.message };
      } else {
        return { ok: false, message: data.message || 'Error en registro' };
      }
    } catch (error) {
      console.error('Error en registro:', error);
      return { ok: false, message: 'Error en el servidor' };
    }
  };

  const logout = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      });
      if (res.ok) {
        localStorage.removeItem('token');
        setUser(null);
        return { ok: true };
      }
      const data = await res.json();
      return { ok: false, message: data.message };
    } catch (error) {
      console.error('Error en logout:', error);
      return { ok: false, message: 'Error en el servidor' };
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
