import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { createSocket } from '@/lib/socket';
import { EVENTS, ERROR_CODES } from '@/constants/events';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const { token, logout } = useAuth();
  const [socket, setSocket] = useState(null);
  const [status, setStatus] = useState('disconnected'); // 'connecting' | 'connected' | 'disconnected' | 'unauthorized'
  const [onlineUsers, setOnlineUsers] = useState([]);

  useEffect(() => {
    if (!token) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
        setStatus('disconnected');
        setOnlineUsers([]);
      }
      return;
    }

    const newSocket = createSocket(token);
    setSocket(newSocket);
    setStatus('connecting');

    newSocket.on('connect', () => {
      setStatus('connected');
    });

    newSocket.on('disconnect', () => {
      setStatus('disconnected');
    });

    newSocket.on('connect_error', (err) => {
      if (err.message === ERROR_CODES.UNAUTHORIZED) {
        setStatus('unauthorized');
        logout();
        newSocket.disconnect();
      } else {
        setStatus('disconnected');
      }
    });

    newSocket.on(EVENTS.SERVER.USERS_ONLINE, (payload) => {
      setOnlineUsers(payload.users);
    });

    newSocket.connect();

    return () => {
      newSocket.off('connect');
      newSocket.off('disconnect');
      newSocket.off('connect_error');
      newSocket.off(EVENTS.SERVER.USERS_ONLINE);
      newSocket.disconnect();
      setSocket(null);
      setStatus('disconnected');
      setOnlineUsers([]);
    };
  }, [token, logout]);

  return (
    <SocketContext.Provider value={{ socket, status, onlineUsers }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
