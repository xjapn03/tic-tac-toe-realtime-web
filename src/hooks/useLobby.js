import { useContext, useMemo } from 'react';
import { useSocket } from '@/hooks/useSocket';
import { useAuth } from '@/hooks/useAuth';
import { LobbyContext } from '@/context/contexts';

/**
 * Access the global lobby state (invitation queues, actions, error toast).
 *
 * The state itself lives in `LobbyProvider` (mounted once above the routes) so
 * it survives navigation and socket reconnects. This hook only derives the
 * filtered `onlineUsers` list and re-exposes the context.
 * @returns {object} The lobby state and actions.
 */
export const useLobby = () => {
  const { onlineUsers: allUsers } = useSocket();
  const { user } = useAuth();
  const lobby = useContext(LobbyContext);

  // Filtrar al propio usuario de la lista de conectados comparando por `id`
  // (la API expone UUIDs; `username` era un rodeo temporal).
  const onlineUsers = useMemo(
    () => allUsers.filter((u) => u.id !== user?.id),
    [allUsers, user]
  );

  return {
    ...lobby,
    onlineUsers,
  };
};
