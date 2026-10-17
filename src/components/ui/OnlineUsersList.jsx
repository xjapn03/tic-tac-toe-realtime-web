import React from 'react';
import { Button } from '@/components/ui/Button';

const STATUS_LABEL = {
  in_game: 'En partida',
  online: 'En línea',
};

const STATUS_STYLE = {
  in_game: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
  online: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
};

export const OnlineUsersList = ({ users, onInvite }) => {
  if (users.length === 0) {
    return <p className="text-slate-400 text-center py-4">No hay otros jugadores en línea.</p>;
  }

  return (
    <ul className="space-y-2">
      {users.map((user) => {
        // The CPU is always available: ignore any status and never disable it.
        const isBot = Boolean(user.isBot);
        const inGame = !isBot && user.status === 'in_game';
        const status = inGame ? 'in_game' : 'online';

        return (
          <li
            key={user.id}
            className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between bg-slate-800 p-4 rounded-lg shadow border border-slate-700"
          >
            <span className="flex items-center justify-between gap-2 sm:justify-start">
              <span className="font-semibold break-all">{user.username}</span>
              {isBot && (
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full border border-violet-500/40 bg-violet-500/15 text-violet-300">
                  CPU
                </span>
              )}
              <span
                className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${STATUS_STYLE[status]}`}
              >
                {STATUS_LABEL[status]}
              </span>
            </span>
            <Button
              variant={isBot ? 'bot' : 'primary'}
              disabled={inGame}
              title={isBot ? 'Jugar contra la CPU' : inGame ? 'El jugador está en una partida' : undefined}
              onClick={() => onInvite(user.id)}
            >
              {isBot ? 'Jugar' : 'Invitar'}
            </Button>
          </li>
        );
      })}
    </ul>
  );
};
