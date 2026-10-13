import { useContext } from 'react';
import { SocketContext } from '@/context/contexts';

/**
 * Access the realtime context (socket instance, connection status and online users).
 * Lives in its own module so the component file only exports components,
 * which keeps React Fast Refresh working.
 * @returns {{socket: object|null, status: string, onlineUsers: Array<{id: string, username: string}>}}
 */
export const useSocket = () => useContext(SocketContext);
