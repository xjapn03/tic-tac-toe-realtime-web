import { io } from 'socket.io-client';

// Default to same-origin: in dev the Vite proxy forwards /socket.io to the
// backend, and in production Nginx does. This is what lets a phone on the LAN
// reach the game through the same host/port it loaded the app from, instead of
// resolving `localhost` to the phone itself.
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || '/';

export const createSocket = (token) => {
  return io(SOCKET_URL, {
    auth: { token },
    autoConnect: false,
    transports: ['polling', 'websocket'], // Vital para evitar interrupciones en el handshake
  });
};
