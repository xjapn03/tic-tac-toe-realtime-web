import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { createSocket } from '@/lib/socket';
import { EVENTS, ERROR_CODES } from '@/constants/events';
import { SocketContext } from '@/context/contexts';

export const SocketProvider = ({ children }) => {
  const { token, logout } = useAuth();
  const [connectionState, setConnectionState] = useState('connecting');
  const [onlineUsers, setOnlineUsers] = useState([]);

  // The socket is an external resource derived from the token. Creating it with
  // useMemo (instead of inside an effect) avoids calling setState during render.
  const socket = useMemo(() => (token ? createSocket(token) : null), [token]);

  // A socket that exists but has not connected yet is "connecting"; with no
  // socket the user is simply "disconnected".
  const status = socket ? connectionState : 'disconnected';

  useEffect(() => {
    if (!socket) {
      return undefined;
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

    socket.connect();

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('connect_error', handleConnectError);
      socket.off(EVENTS.SERVER.USERS_ONLINE, handleUsersOnline);
      socket.disconnect();
    };
  }, [socket, logout]);

  return (
    <SocketContext.Provider value={{ socket, status, onlineUsers }}>
      {children}
    </SocketContext.Provider>
  );
};
