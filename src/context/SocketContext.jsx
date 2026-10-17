import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { createSocket } from '@/lib/socket';
import { EVENTS, ERROR_CODES } from '@/constants/events';
import { SocketContext } from '@/context/contexts';

export const SocketProvider = ({ children }) => {
  const { token, logout } = useAuth();
  const [connectionState, setConnectionState] = useState('connecting');
  const [onlineUsers, setOnlineUsers] = useState([]);

  // Creamos el socket una sola vez utilizando el token
  const socket = useMemo(() => {
    if (!token) return null;
    return createSocket(token);
  }, [token]);

  const status = socket ? connectionState : 'disconnected';

  useEffect(() => {
    if (!socket) {
      setConnectionState('disconnected');
      return;
    }

    const handleConnect = () => setConnectionState('connected');
    const handleDisconnect = () => setConnectionState('disconnected');
    const handleConnectError = (error) => {
      if (error.message === ERROR_CODES.UNAUTHORIZED) {
        setConnectionState('unauthorized');
        logout();
        socket.disconnect();
      } else {
        setConnectionState('disconnected');
      }
    };
    const handleUsersOnline = (payload) => setOnlineUsers(payload.users);

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('connect_error', handleConnectError);
    socket.on(EVENTS.SERVER.USERS_ONLINE, handleUsersOnline);

    // Conectar solo si no está conectado ya
    if (!socket.connected) {
      socket.connect();
    }

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('connect_error', handleConnectError);
      socket.off(EVENTS.SERVER.USERS_ONLINE, handleUsersOnline);
      // Solo desconectamos si el token realmente desaparece (logout)
      if (!token) {
        socket.disconnect();
      }
    };
  }, [socket, logout, token]);

  return (
    <SocketContext.Provider value={{ socket, status, onlineUsers }}>
      {children}
    </SocketContext.Provider>
  );
};