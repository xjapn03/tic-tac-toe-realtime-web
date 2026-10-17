import React from 'react';
import { useAuth } from '@/hooks/useAuth';

export function GameOverModal({ gameOverData, onReturnToLobby }) {
  const { user } = useAuth();

  if (!gameOverData) return null;

  const { result, winner } = gameOverData;

  let title = 'Fin de la partida';
  let message = 'La partida ha finalizado.';
  let badgeColor = 'bg-slate-700 text-slate-200 border-slate-600';
  let icon = '🎮';

  if (result === 'DRAW' || winner === null) {
    title = '¡Empate!';
    message = 'Ha sido una partida muy reñida. ¡Ninguno cedió terreno!';
    badgeColor = 'bg-amber-500/20 text-amber-400 border-amber-500/30';
    icon = '🤝';
  } else if (result === 'ABANDON') {
    title = 'Partida Finalizada';
    message = winner === user?.username 
      ? '¡Tu oponente ha abandonado la partida! Se te otorga la victoria.' 
      : 'Has abandonado o la partida ha terminado por desconexión.';
    badgeColor = 'bg-rose-500/20 text-rose-400 border-rose-500/30';
    icon = '🚪';
  } else {
    const isWinner = winner === user?.username;

    if (isWinner) {
      title = '¡Victoria!';
      message = '¡Felicidades! Has ganado el duelo.';
      badgeColor = 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
      icon = '🏆';
    } else {
      title = 'Derrota';
      message = `¡${winner} ha conseguido la victoria en esta partida!`;
      badgeColor = 'bg-rose-500/20 text-rose-400 border-rose-500/30';
      icon = '💀';
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-sm bg-slate-800 border border-slate-700 rounded-2xl p-6 shadow-2xl text-center flex flex-col items-center">
        {/* Icono */}
        <div className="text-5xl mb-3">{icon}</div>

        {/* Badge de Estado */}
        <div className={`px-4 py-1.5 rounded-full border text-xs font-bold uppercase tracking-wider mb-2 ${badgeColor}`}>
          {title}
        </div>

        {/* Mensaje */}
        <p className="text-slate-300 text-sm mb-6 leading-relaxed">
          {message}
        </p>

        {/* Botón de Retorno */}
        <div className="w-full">
          <button
            onClick={onReturnToLobby}
            className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg transition duration-200 cursor-pointer flex items-center justify-center gap-2"
          >
            Volver al Lobby / Nueva Partida
          </button>
        </div>
      </div>
    </div>
  );
}