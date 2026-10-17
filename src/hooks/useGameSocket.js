import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { EVENTS } from '@/constants/events';

export function useGameSocket(socket, gameId) {
  const [gameState, setGameState] = useState(null);
  const [gameOverData, setGameOverData] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!socket || !gameId) return;

    const requestState = () => {
      if (socket.connected) {
        socket.emit(EVENTS.CLIENT.GAME_REJOIN, { gameId });
      }
    };

    const handleConnect = () => {
      requestState();
    };

    const handleGameState = (state) => {
      if (state) {
        setGameState(state);
      }
    };

    const handleGameOver = (data) => {
      setGameOverData(data);
    };

    const handleError = (err) => {
      console.error("Error en socket del juego:", err);
    };

    if (socket.connected) {
      requestState();
    }

    socket.on('connect', handleConnect);
    socket.on(EVENTS.SERVER.GAME_STATE, handleGameState);
    socket.on(EVENTS.SERVER.GAME_OVER, handleGameOver);
    socket.on(EVENTS.SERVER.ERROR, handleError);

    const interval = setInterval(requestState, 1000);

    return () => {
      socket.off('connect', handleConnect);
      socket.off(EVENTS.SERVER.GAME_STATE, handleGameState);
      socket.off(EVENTS.SERVER.GAME_OVER, handleGameOver);
      socket.off(EVENTS.SERVER.ERROR, handleError);
      clearInterval(interval);
    };
  }, [socket, gameId]);

  const makeMove = useCallback((position) => {
    if (!socket || !socket.connected) return;

    // Actualización optimista local
    setGameState((prevState) => {
      if (!prevState) return prevState;
      const currentCell = prevState.board[position];
      if (currentCell !== null && currentCell !== undefined && currentCell !== '') return prevState;

      const newBoard = [...prevState.board];
      newBoard[position] = 'X';
      return { ...prevState, board: newBoard };
    });

    socket.emit(EVENTS.CLIENT.GAME_MOVE, { gameId, position });

    setTimeout(() => {
      if (socket.connected) {
        socket.emit(EVENTS.CLIENT.GAME_REJOIN, { gameId });
      }
    }, 150);
  }, [socket, gameId]);

  const leaveGame = useCallback(() => {
    if (socket && socket.connected) {
      socket.emit(EVENTS.CLIENT.GAME_LEAVE, { gameId });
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