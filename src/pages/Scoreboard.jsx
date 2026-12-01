import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiCall } from '@/lib/api';
import { IconArrowLeft, IconTrophy } from '@/components/ui/Icons';

/**
 * Tabla de lideres: GET /api/scoreboard
 * Respuesta: { leaderboard: [{ username, wins }] } (docs/API.md)
 * Solo lectura y sin estado en el cliente: renderiza lo que devuelve la API.
 */
export const Scoreboard = () => {
  const navigate = useNavigate();
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const response = await apiCall('/scoreboard');
        if (!cancelled) setLeaderboard(response.leaderboard);
      } catch {
        if (!cancelled) setError('No se pudo cargar la tabla de lideres.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const rankStyle = (rank) =>
    rank === 1 ? 'text-amber-400 font-extrabold' : rank === 2 ? 'text-slate-200 font-bold' : rank === 3 ? 'text-amber-600 font-bold' : 'text-slate-300';

  return (
    <div className="flex flex-col items-center min-h-screen bg-slate-900 text-white p-6">
      <div className="w-full max-w-2xl flex justify-between items-center bg-slate-800 p-4 rounded-xl shadow border border-slate-700 mb-6">
        <h1 className="text-xl font-bold flex items-center gap-2">
          <IconTrophy className="h-6 w-6 text-amber-400" />
          Tabla de lideres
        </h1>
        <button
          type="button"
          onClick={() => navigate('/lobby')}
          className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-sm font-semibold rounded-lg transition duration-200 cursor-pointer"
        >
          <IconArrowLeft className="h-4 w-4" />
          Volver
        </button>
      </div>

      <div className="w-full max-w-2xl bg-slate-800 border border-slate-700 rounded-2xl p-6 shadow-xl">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500 mb-4"></div>
            <p className="text-slate-400 text-sm">Cargando clasificacion...</p>
          </div>
        ) : error ? (
          <div className="text-center py-10 text-rose-400">
            <p>{error}</p>
          </div>
        ) : leaderboard.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-slate-400 text-base">No hay registros con victorias en la tabla todavia.</p>
            <p className="text-slate-500 text-xs mt-2">Gana una partida decisiva para aparecer en el ranking.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-700 text-slate-400 text-xs uppercase tracking-wider">
                  <th scope="col" className="py-3 px-4 font-semibold">Posicion</th>
                  <th scope="col" className="py-3 px-4 font-semibold">Jugador</th>
                  <th scope="col" className="py-3 px-4 font-semibold text-right">Victorias</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/50">
                {leaderboard.map((player, index) => {
                  const rank = index + 1;
                  return (
                    <tr key={player.username} className="hover:bg-slate-700/30 transition-colors">
                      <td className={`py-3 px-4 ${rankStyle(rank)}`}>{rank}</td>
                      <td className="py-3 px-4 font-medium text-slate-100">{player.username}</td>
                      <td className="py-3 px-4 text-right font-bold text-blue-400">{player.wins}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
