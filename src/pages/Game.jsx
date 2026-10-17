import React, { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useSocket } from '@/hooks/useSocket';
import { useGameSocket } from '@/hooks/useGameSocket';
import { Board } from '@/components/ui/Board';
import { GameOverModal } from '@/components/ui/GameOverModal';

export const Game = () => {
  const { id: gameId } = useParams();
  const { socket } = useSocket();
  const { gameState, gameOverData, lastError, makeMove, leaveGame, clearError } = useGameSocket(socket, gameId);

  const board = gameState?.board || Array(9).fill(null);

  // El backend envia el username en currentTurn (docs/EVENTS.md).
  const turnDisplay = gameState?.currentTurn ? `Turno de: ${gameState.currentTurn}` : 'Cargando turno...';

  const handleCellClick = (position) => {
    if (!gameOverData) {
      makeMove(position);
    }
  };

  // Ocultar el toast de error automaticamente (misma UX que el lobby).
  useEffect(() => {
    if (lastError) {
      const timer = setTimeout(clearError, 3000);
      return () => clearTimeout(timer);
    }
  }, [lastError, clearError]);

  return (
    <div className="flex flex-col items-center justify-between min-h-screen bg-slate-900 text-white p-6">
      {/* Header / Info */}
      <div className="w-full max-w-md flex justify-between items-center bg-slate-800 p-4 rounded-xl shadow border border-slate-700">
        <div className="pr-2">
          <h1 className="text-xl font-bold">Tic-Tac-Toe</h1>
          <span className="text-xs text-slate-400 block break-all">ID: {gameId}</span>
        </div>
        <button
          onClick={leaveGame}
          className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-sm font-semibold rounded-lg transition duration-200 cursor-pointer shrink-0"
        >
          Abandonar
        </button>
      </div>

      {/* Indicador de turno */}
      <div className="my-6 text-center">
        <p className="text-sm uppercase tracking-wider text-slate-400 mb-2">Turno actual</p>
        <div className="inline-flex items-center gap-3 px-5 py-2.5 bg-slate-800 rounded-full border border-slate-700 shadow-inner">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span>
          </span>
          <span className="text-xl font-extrabold text-blue-400">{turnDisplay}</span>
        </div>
      </div>

      {/* Tablero */}
      <div className="flex-grow flex items-center justify-center">
        <Board board={board} onCellClick={handleCellClick} disabled={gameOverData !== null} />
      </div>

      <div className="h-10"></div>

      {/* Modal de fin de partida */}
      <GameOverModal gameOverData={gameOverData} onReturnToLobby={leaveGame} />

      {/* Toast de error de socket (error:event) */}
      {lastError && (
        <div className="fixed bottom-4 right-4 bg-red-600 text-white px-4 py-2 rounded shadow-lg">
          {lastError.message}
        </div>
      )}
    </div>
  );
};
