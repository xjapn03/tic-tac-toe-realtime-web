import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { IconArrowLeft } from '@/components/ui/Icons';

export const Profile = () => {
  const { user, updateUsername, deleteAccount } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState(user?.username ?? '');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleRename = async (event) => {
    event.preventDefault();
    setFeedback(null);

    const nextUsername = username.trim();
    if (!nextUsername || nextUsername === user?.username) {
      return;
    }

    setSaving(true);
    try {
      await updateUsername(nextUsername);
      setFeedback({ type: 'ok', text: 'Nombre actualizado.' });
    } catch (error) {
      setFeedback({ type: 'error', text: error.message });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setFeedback(null);
    setDeleting(true);
    try {
      await deleteAccount();
      navigate('/');
    } catch (error) {
      setFeedback({ type: 'error', text: error.message });
      setDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center p-4 sm:p-6">
      <div className="w-full max-w-lg flex flex-col gap-6">
        <div className="flex items-center justify-between bg-slate-800 p-4 rounded-xl shadow border border-slate-700">
          <h1 className="text-xl font-bold">Mi perfil</h1>
          <button
            type="button"
            onClick={() => navigate('/lobby')}
            className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-sm font-semibold rounded-lg transition duration-200 cursor-pointer"
          >
            <IconArrowLeft className="h-4 w-4" />
            Volver al lobby
          </button>
        </div>

        <section className="bg-slate-800 border border-slate-700 rounded-2xl p-6 shadow-xl">
          <h2 className="text-lg font-bold mb-1">Cambiar nombre</h2>
          <p className="text-sm text-slate-400 mb-4 break-all">
            Nombre actual: <span className="text-slate-200 font-medium">{user?.username}</span>
          </p>
          <form onSubmit={handleRename} className="flex flex-col sm:flex-row gap-3">
            <Input
              className="flex-1"
              value={username}
              maxLength={20}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="Nuevo nombre"
              aria-label="Nuevo nombre de usuario"
            />
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? 'Guardando...' : 'Guardar'}
            </Button>
          </form>
        </section>

        <section className="bg-slate-800 border border-rose-700/50 rounded-2xl p-6 shadow-xl">
          <h2 className="text-lg font-bold mb-1 text-rose-400">Eliminar cuenta</h2>
          <p className="text-sm text-slate-400 mb-4">
            Se borrarán tu historial de partidas y tu posición en el scoreboard. Esta acción no se
            puede deshacer.
          </p>

          {confirmDelete ? (
            <div className="flex flex-col sm:flex-row gap-3">
              <Button variant="danger" onClick={handleDelete} disabled={deleting}>
                {deleting ? 'Eliminando...' : 'Sí, eliminar mi cuenta'}
              </Button>
              <Button variant="secondary" onClick={() => setConfirmDelete(false)} disabled={deleting}>
                Cancelar
              </Button>
            </div>
          ) : (
            <Button variant="danger" onClick={() => setConfirmDelete(true)}>
              Eliminar mi cuenta
            </Button>
          )}
        </section>

        {feedback && (
          <p
            role="status"
            className={`text-sm text-center ${feedback.type === 'ok' ? 'text-emerald-400' : 'text-rose-400'}`}
          >
            {feedback.text}
          </p>
        )}
      </div>
    </div>
  );
};
