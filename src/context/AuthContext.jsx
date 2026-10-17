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

  // Renames the current user (PUT /users/me) and rotates the JWT so every
  // later request and the live socket carry the new username.
  const updateUsername = async (username) => {
    const data = await apiCall('/users/me', {
      method: 'PUT',
      body: JSON.stringify({ username }),
    });

    setToken(data.token);
    localStorage.setItem('token', data.token);
    setUser({ id: data.user.id, username: data.user.username });
    return data.user;
  };

  // Deletes the account (DELETE /users/me); the backend also cascades the
  // user's games, which clears their scoreboard entries.
  const deleteAccount = async () => {
    await apiCall('/users/me', { method: 'DELETE' });
    logout();
  };

  return (
    <AuthContext.Provider
      value={{ user, token, login, register, logout, updateUsername, deleteAccount }}
    >
      {children}
    </AuthContext.Provider>
  );
};
