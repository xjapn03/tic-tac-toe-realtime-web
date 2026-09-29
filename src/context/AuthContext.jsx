import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiCall } from '@/lib/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);

  const login = async (username, password) => {
    const data = await apiCall('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password })
    });
    
    setToken(data.token);
    localStorage.setItem('token', data.token);
    // Ideally we should decode the JWT or fetch user profile, but for now we'll just set an object
    setUser({ username }); 
  };

  const register = async (username, password) => {
    const data = await apiCall('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, password })
    });
    
    setToken(data.token);
    localStorage.setItem('token', data.token);
    setUser({ username });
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

export const useAuth = () => useContext(AuthContext);
