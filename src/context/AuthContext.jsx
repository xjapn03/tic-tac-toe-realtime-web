import React, { useState, useEffect } from 'react';
import { apiCall } from '@/lib/api';
import { AuthContext } from '@/context/contexts';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);

  // Hydrate the user profile from the token on mount (or when it changes).
  // This is what lets a page refresh (F5) know the current `id` and `username`
  // without decoding the JWT: we reuse the existing GET /api/auth/me endpoint.
  useEffect(() => {
    if (!token) {
      return undefined;
    }

    let cancelled = false;

    apiCall('/auth/me')
      .then((data) => {
        if (!cancelled) {
          setUser({ id: data.user.id, username: data.user.username });
        }
      })
      .catch(() => {
        // Invalid/expired token: the socket layer handles the logout on
        // connect_error(UNAUTHORIZED), so we simply keep the token here.
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  const login = async (username, password) => {
    const data = await apiCall('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });

    setToken(data.token);
    localStorage.setItem('token', data.token);
    setUser({ id: data.user.id, username: data.user.username });
  };

  const register = async (username, password) => {
    const data = await apiCall('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });

    setToken(data.token);
    localStorage.setItem('token', data.token);
    setUser({ id: data.user.id, username: data.user.username });
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
