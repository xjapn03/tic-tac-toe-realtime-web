import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdminMetrics } from '@/hooks/useAdminMetrics';
import { ConnectionBadge } from '@/components/ui/ConnectionBadge';
import { Button } from '@/components/ui/Button';
import { IconArrowLeft } from '@/components/ui/Icons';

const STATUS_LABEL = { in_game: 'En partida', online: 'En línea' };
const STATUS_STYLE = {
  in_game: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
  online: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
};

/**
 * A single labelled metric tile.
 * @param {object} props - The props.
 * @param {string} props.label - The tile label.
 * @param {React.ReactNode} props.value - The main value.
 * @param {string} [props.hint] - Optional secondary text.
 * @returns {JSX.Element} The tile.
 */
const StatCard = ({ label, value, hint }) => (
  <div className="bg-slate-800 p-4 rounded-lg shadow border border-slate-700">
    <p className="text-slate-400 text-xs uppercase tracking-wider">{label}</p>
    <p className="text-2xl font-bold mt-1">{value}</p>
    {hint && <p className="text-slate-500 text-xs mt-1">{hint}</p>}
  </div>
);

const formatTime = (value) => {
  if (!value) return '—';
  return new Date(value).toLocaleTimeString();
};

/**
 * In-app admin dashboard (T-18).
 * REST + WebSocket snapshot of connected users, active games, connection
 * counters, event rate and recent errors. Access is enforced server-side.
 * @returns {JSX.Element} The page.
 */
export const Admin = () => {
  const navigate = useNavigate();
  const { metrics, loading, error } = useAdminMetrics();

  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col p-4 sm:p-8">
      <header className="flex flex-wrap justify-between items-center gap-3 mb-6 bg-slate-800 p-4 rounded-lg shadow border border-slate-700">
        <div>
          <h1 className="text-2xl font-bold">Panel de administrador</h1>
          <p className="text-slate-400 text-sm">Métricas en tiempo real del servidor</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <ConnectionBadge />
          <Button variant="secondary" className="flex items-center gap-2" onClick={() => navigate('/lobby')}>
            <IconArrowLeft className="h-4 w-4" />
            Volver al lobby
          </Button>
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto w-full space-y-6">
        {loading && !metrics ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500 mb-4"></div>
            <p className="text-slate-400 text-sm">Cargando métricas...</p>
          </div>
        ) : error && !metrics ? (
          <div className="text-center py-14 text-rose-400">
            <p>{error}</p>
          </div>
        ) : metrics ? (
          <>
            <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard label="Usuarios conectados" value={metrics.users.online} hint={`${metrics.users.bots} bot`} />
              <StatCard label="En partida" value={metrics.users.inGame} />
              <StatCard label="Partidas activas" value={metrics.games.active} />
              <StatCard
                label="Conexiones"
                value={metrics.connections.current}
                hint={`${metrics.connections.total} acumuladas`}
              />
              <StatCard label="Eventos / min" value={metrics.events.perMinute} hint={`${metrics.events.total} totales`} />
              <StatCard label="Errores" value={metrics.errors.total} hint={`${metrics.errors.recent.length} recientes`} />
            </section>

            <section className="bg-slate-800 border border-slate-700 rounded-xl p-5 shadow">
              <h2 className="text-lg font-bold mb-3">Jugadores en línea</h2>
              {metrics.users.list.length === 0 ? (
                <p className="text-slate-400 text-sm">Sin usuarios conectados.</p>
              ) : (
                <ul className="space-y-2">
                  {metrics.users.list.map((user) => (
                    <li key={user.id} className="flex items-center justify-between bg-slate-900/60 px-3 py-2 rounded">
                      <span className="flex items-center gap-2">
                        <span className="font-semibold break-all">{user.username}</span>
                        {user.isBot && (
                          <span className="text-xs font-semibold px-2 py-0.5 rounded-full border border-violet-500/40 bg-violet-500/15 text-violet-300">
                            CPU
                          </span>
                        )}
                      </span>
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${STATUS_STYLE[user.status]}`}>
                        {STATUS_LABEL[user.status]}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="bg-slate-800 border border-slate-700 rounded-xl p-5 shadow">
              <h2 className="text-lg font-bold mb-3">Partidas activas</h2>
              {metrics.games.list.length === 0 ? (
                <p className="text-slate-400 text-sm">No hay partidas en curso.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-slate-700 text-slate-400 text-xs uppercase tracking-wider">
                        <th scope="col" className="py-2 px-3 font-semibold">Jugador X</th>
                        <th scope="col" className="py-2 px-3 font-semibold">Jugador O</th>
                        <th scope="col" className="py-2 px-3 font-semibold">Inicio</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700/50">
                      {metrics.games.list.map((game) => (
                        <tr key={game.id}>
                          <td className="py-2 px-3">{game.playerX.username}</td>
                          <td className="py-2 px-3">
                            {game.playerO.username}
                            {game.isBot && <span className="ml-2 text-xs text-violet-300">CPU</span>}
                          </td>
                          <td className="py-2 px-3 text-slate-400">{formatTime(game.startedAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className="bg-slate-800 border border-slate-700 rounded-xl p-5 shadow">
              <h2 className="text-lg font-bold mb-3">Errores recientes</h2>
              {metrics.errors.recent.length === 0 ? (
                <p className="text-slate-400 text-sm">Sin errores registrados.</p>
              ) : (
                <ul className="space-y-2">
                  {metrics.errors.recent.map((entry, index) => (
                    <li key={`${entry.at}-${index}`} className="bg-slate-900/60 px-3 py-2 rounded text-sm">
                      <div className="flex flex-wrap items-center gap-2 text-slate-400 text-xs">
                        <span className="font-mono">{formatTime(entry.at)}</span>
                        <span className="px-2 py-0.5 rounded-full border border-slate-600">{entry.source}</span>
                        {entry.status && <span className="text-amber-300">HTTP {entry.status}</span>}
                        {entry.code && <span className="text-amber-300">{entry.code}</span>}
                        {entry.method && entry.url && (
                          <span className="font-mono">
                            {entry.method} {entry.url}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-rose-300 break-words">{entry.message}</p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        ) : null}
      </main>
    </div>
  );
};
