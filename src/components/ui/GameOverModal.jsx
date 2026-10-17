import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { IconTrophy, IconFrown, IconHandshake, IconLogOut, IconArrowLeft } from '@/components/ui/Icons';

const RESULT_DRAW = 'DRAW';
const RESULT_ABANDON = 'ABANDON';

export function GameOverModal({ gameOverData, onReturnToLobby }) {
  const { user } = useAuth();

  if (!gameOverData) return null;

  const { result, winner } = gameOverData;
  const isWinner = winner === user?.username;

  // Estado visual por defecto y ajustado segun el resultado del servidor
  // (autoridad del estado). Los payloads siguen docs/EVENTS.md.
  let title = 'Fin de la partida';
  let message = 'La partida ha finalizado.';
  let badgeColor = 'bg-slate-700/40 text-slate-200 border-slate-600';
  let Icon = IconTrophy;

  if (result === RESULT_DRAW || winner === null) {
    title = 'Empate';
    message = 'Ha sido una partida muy reñida. Ninguno cedió terreno.';
    badgeColor = 'bg-amber-500/20 text-amber-400 border-amber-500/30';
    Icon = IconHandshake;
  } else if (result === RESULT_ABANDON) {
    if (isWinner) {
      title = 'Victoria';
      message = '¡Tu oponente ha abandonado la partida! Se te otorga la victoria.';
      badgeColor = 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
      Icon = IconTrophy;
    } else {
      title = 'Partida finalizada';
      message = 'Has abandonado o la partida ha terminado por desconexión.';
      badgeColor = 'bg-rose-500/20 text-rose-400 border-rose-500/30';
      Icon = IconLogOut;
    }
  } else if (isWinner) {
    title = 'Victoria';
    message = '¡Felicidades! Has ganado el duelo.';
    badgeColor = 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
    Icon = IconTrophy;
  } else {
    title = 'Derrota';
    message = `${winner} ha conseguido la victoria en esta partida.`;
    badgeColor = 'bg-rose-500/20 text-rose-400 border-rose-500/30';
    Icon = IconFrown;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-sm bg-slate-800 border border-slate-700 rounded-2xl p-6 shadow-2xl text-center flex flex-col items-center">
        {/* Icono de resultado */}
        <div className={`mb-4 flex h-20 w-20 items-center justify-center rounded-full border ${badgeColor}`}>
          <Icon className="h-10 w-10" />
        </div>

        {/* Badge de estado */}
        <div className={`px-4 py-1.5 rounded-full border text-xs font-bold uppercase tracking-wider mb-2 ${badgeColor}`}>
          {title}
        </div>

        {/* Mensaje */}
        <p className="text-slate-300 text-sm mb-6 leading-relaxed">{message}</p>

        {/* Botón de retorno */}
        <button
          onClick={onReturnToLobby}
          className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg transition duration-200 cursor-pointer flex items-center justify-center gap-2"
        >
          <IconArrowLeft className="h-5 w-5" />
          Volver al Lobby
        </button>
      </div>
    </div>
  );
}
