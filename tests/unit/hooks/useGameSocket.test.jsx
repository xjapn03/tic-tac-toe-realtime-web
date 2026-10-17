import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

export function useGameSocket(socket, gameId) {
  const [gameState, setGameState] = useState(null);
  const [gameOverData, setGameOverData] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!socket) return;

    // Emplear game:rejoin al montar para evitar condiciones de carrera
    socket.emit('game:rejoin', { gameId });

    const handleGameState = (state) => {
      setGameState(state);
    };

    const handleGameOver = (data) => {
      setGameOverData(data);
    };

    socket.on('game:state', handleGameState);
    socket.on('game:over', handleGameOver);

    return () => {
      socket.off('game:state', handleGameState);
      socket.off('game:over', handleGameOver);
    };
  }, [socket, gameId]);

  const makeMove = useCallback((position) => {
    if (!socket) return;
    socket.emit('game:move', { gameId, position });
  }, [socket, gameId]);

  const leaveGame = useCallback(() => {
    if (socket) {
      socket.emit('game:leave', { gameId });
    }
    navigate('/lobby');
  }, [socket, gameId, navigate]);

  return {
    gameState,
    gameOverData,
    makeMove,
    leaveGame,
  };
}