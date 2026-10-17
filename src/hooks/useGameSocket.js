import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { EVENTS } from '@/constants/events';

/**
 * Custom hook del ciclo de vida de la partida (T-09).
 *
 * El servidor es la autoridad del estado (docs/EVENTS.md): el cliente NUNCA
 * asume el estado inicial, por eso emite `game:rejoin` al montar y tras cada
 * reconexion, y ya no aplica actualizaciones optimistas (el servidor responde
 * con `game:state` y ese es el unico origen de verdad).
 */
export function useGameSocket(socket, gameId) {
  const [gameState, setGameState] = useState(null);
  const [gameOverData, setGameOverData] = useState(null);
  const [lastError, setLastError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!socket || !gameId) return undefined;

    // Al volver a conectar (proxy, corte de red) el estado puede haber cambiado.
    const requestState = () => {
      if (socket.connected) {
        socket.emit(EVENTS.CLIENT.GAME_REJOIN, { gameId });
      }
    };

    if (socket.connected) {
      requestState();
    }

    const handleGameState = (state) => setGameState(state);
    const handleGameOver = (data) => setGameOverData(data ?? null);
    const handleError = (payload) => {
      setLastError(payload ?? { code: 'INTERNAL_ERROR', message: 'Error desconocido' });
    };

    socket.on('connect', requestState);
    socket.on(EVENTS.SERVER.GAME_STATE, handleGameState);
    socket.on(EVENTS.SERVER.GAME_OVER, handleGameOver);
    socket.on(EVENTS.SERVER.ERROR, handleError);

    return () => {
      socket.off('connect', requestState);
      socket.off(EVENTS.SERVER.GAME_STATE, handleGameState);
      socket.off(EVENTS.SERVER.GAME_OVER, handleGameOver);
      socket.off(EVENTS.SERVER.ERROR, handleError);
    };
  }, [socket, gameId]);

  const makeMove = useCallback(
    (position) => {
      if (!socket?.connected || gameOverData) return;
      socket.emit(EVENTS.CLIENT.GAME_MOVE, { gameId, position });
    },
    [socket, gameId, gameOverData]
  );

  const leaveGame = useCallback(() => {
    // Solo emitir si la partida sigue activa: tras game:over el backend
    // responderia error:event GAME_FINISHED.
    if (socket?.connected && !gameOverData) {
      socket.emit(EVENTS.CLIENT.GAME_LEAVE, { gameId });
    }
    navigate('/lobby');
  }, [socket, gameId, gameOverData, navigate]);

  const clearError = useCallback(() => setLastError(null), []);

  return { gameState, gameOverData, lastError, makeMove, leaveGame, clearError };
}
