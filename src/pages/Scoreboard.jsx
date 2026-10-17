import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiCall } from '@/lib/api';

export const Scoreboard = () => {
  const navigate = useNavigate();
  const [scores, setScores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchScoreboard = async () => {
      try {
        setLoading(true);
        const response = await apiCall('/scoreboard');
        
        // Manejo flexible para soportar array directo o la propiedad leaderboard del backend
        let dataList = [];
        if (Array.isArray(response)) {
          dataList = response;
        } else if (response && Array.isArray(response.leaderboard)) {
          dataList = response.leaderboard; // <-- Aquí se mapea la respuesta del backend
        } else if (response && Array.isArray(response.scores)) {
          dataList = response.scores;
        } else if (response && Array.isArray(response.ranking)) {
          dataList = response.ranking;
        } else if (response && Array.isArray(response.data)) {
          dataList = response.data;
        }

        setScores(dataList);
      } catch (err) {
        console.error("Error al cargar scoreboard:", err);
        setError('No se pudo cargar la tabla de líderes.');
      } finally {
        setLoading(false);
      }
    };

    fetchScoreboard();
  }, []);

  return (
    <div className="flex flex-col items-center min-h-screen bg-slate-900 text-white p-6">
      {/* Header / Navegación */}
      <div className="w-full max-w-2xl flex justify-between items-center bg-slate-800 p-4 rounded-xl shadow border border-slate-700 mb-6">
        <h1 className="text-xl font-bold">🏆 Tabla de Líderes</h1>
        <button
          onClick={() => navigate(-1)}
          className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-sm font-semibold rounded-lg transition duration-200 cursor-pointer"
        >
          Volver
        </button>
      </div>

      {/* Contenido principal */}
      <div className="w-full max-w-2xl bg-slate-800 border border-slate-700 rounded-2xl p-6 shadow-xl">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500 mb-4"></div>
            <p className="text-slate-400 text-sm">Cargando clasificación...</p>
          </div>
        ) : error ? (
          <div className="text-center py-10 text-rose-400">
            <p>{error}</p>
          </div>
        ) : scores.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-slate-400 text-base">No hay registros con victorias en la tabla todavía.</p>
            <p className="text-slate-500 text-xs mt-2">Termina una partida con un ganador decisivo para ver el ranking.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-700 text-slate-400 text-xs uppercase tracking-wider">
                  <th className="py-3 px-4 font-semibold">Posición</th>
                  <th className="py-3 px-4 font-semibold">Jugador</th>
                  <th className="py-3 px-4 font-semibold text-right">Victorias</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/50">
                {scores.map((player, index) => {
                  const rank = index + 1;
                  let badgeClass = 'text-slate-300';
                  if (rank === 1) badgeClass = 'text-amber-400 font-extrabold';
                  else if (rank === 2) badgeClass = 'text-slate-200 font-bold';
                  else if (rank === 3) badgeClass = 'text-amber-600 font-bold';

                  return (
                    <tr key={player.id || player.username || index} className="hover:bg-slate-700/30 transition-colors">
                      <td className={`py-3 px-4 ${badgeClass}`}>
                        {rank === 1 ? '🥇 1º' : rank === 2 ? '🥈 2º' : rank === 3 ? '🥉 3º' : `${rank}º`}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-100">
                        {player.username || player.name}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-blue-400">
                        {player.wins ?? player.victories ?? 0}
                      </td>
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