import { useEffect, useState } from 'react';
import { apiCall } from '@/lib/api';
import { useSocket } from '@/hooks/useSocket';
import { EVENTS } from '@/constants/events';

/**
 * Provides the admin metrics snapshot: an initial REST fetch plus live updates
 * over the `admin:metrics` WebSocket channel.
 *
 * The server is the authority: `admin:subscribe` is a no-op for non-admins, so
 * this hook only ever receives data for an allowlisted administrator. On mount
 * it loads `GET /api/admin/stats`; on every reconnect it re-subscribes and the
 * server pushes a fresh snapshot immediately.
 * @returns {{metrics: object|null, loading: boolean, error: string|null}} The metrics state.
 */
export const useAdminMetrics = () => {
  const { socket } = useSocket();
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Initial snapshot so the panel has content before the first socket push.
  useEffect(() => {
    let cancelled = false;

    apiCall('/admin/stats')
      .then((data) => {
        if (!cancelled) {
          setMetrics(data);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || 'No se pudieron cargar las métricas.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Live updates: subscribe on (re)connect and keep the latest snapshot.
  useEffect(() => {
    if (!socket) {
      return undefined;
    }

    const handleMetrics = (payload) => {
      setMetrics(payload);
      setError(null);
    };

    const subscribe = () => socket.emit(EVENTS.CLIENT.ADMIN_SUBSCRIBE);

    socket.on(EVENTS.SERVER.ADMIN_METRICS, handleMetrics);
    socket.on('connect', subscribe);

    if (socket.connected) {
      subscribe();
    }

    return () => {
      socket.off(EVENTS.SERVER.ADMIN_METRICS, handleMetrics);
      socket.off('connect', subscribe);
      socket.emit(EVENTS.CLIENT.ADMIN_UNSUBSCRIBE);
    };
  }, [socket]);

  return { metrics, loading, error };
};
