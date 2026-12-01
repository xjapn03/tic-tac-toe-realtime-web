import { createContext } from 'react';

/**
 * React contexts live in their own module (separate from their Providers) so
 * the provider files only export components. This is required by React Fast
 * Refresh: a file that mixes component and non-component exports forces a full
 * reload instead of a hot update.
 */
export const AuthContext = createContext();
export const SocketContext = createContext();
export const LobbyContext = createContext();
