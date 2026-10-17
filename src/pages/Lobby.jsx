import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useLobby } from '@/hooks/useLobby';
import { ConnectionBadge } from '@/components/ui/ConnectionBadge';
import { OnlineUsersList } from '@/components/ui/OnlineUsersList';
import { InvitationModal } from '@/components/ui/InvitationModal';
import { Button } from '@/components/ui/Button';
import { IconTrophy, IconLogOut } from '@/components/ui/Icons';

export const Lobby = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const {
    onlineUsers,
    invitationsReceived,
    sendInvite,
    acceptInvite,
    declineInvite,
    errorToast,
    setErrorToast
  } = useLobby();

  useEffect(() => {
    if (errorToast) {
      const timer = setTimeout(() => setErrorToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [errorToast, setErrorToast]);

  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col p-4 sm:p-8">
      {/* Header */}
      <header className="flex flex-wrap justify-between items-center gap-3 mb-8 bg-slate-800 p-4 rounded-lg shadow border border-slate-700">
        <div>
          <h1 className="text-2xl font-bold">Lobby</h1>
          <p className="text-slate-400 break-all">Bienvenido, {user?.username}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <ConnectionBadge />
          <Button variant="secondary" onClick={() => navigate('/profile')}>Mi perfil</Button>
          <Button variant="danger" className="flex items-center gap-2" onClick={logout}>
            <IconLogOut className="h-4 w-4" />
            Cerrar Sesión
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-4xl mx-auto w-full">
        <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
          <h2 className="text-xl font-bold">Jugadores en línea</h2>
          <button
            type="button"
            onClick={() => navigate('/scoreboard')}
            className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-sm font-semibold rounded-lg transition duration-200 cursor-pointer"
          >
            <IconTrophy className="h-4 w-4" />
            Ver Scoreboard
          </button>
        </div>
        <OnlineUsersList users={onlineUsers} onInvite={sendInvite} />
      </main>

      {/* Toast de error */}
      {errorToast && (
        <div className="fixed bottom-4 right-4 bg-red-600 text-white px-4 py-2 rounded shadow-lg animate-bounce">
          {errorToast}
        </div>
      )}

      {/* Modal de Invitación */}
      <InvitationModal
        invitation={invitationsReceived[0]}
        queueLength={invitationsReceived.length}
        onAccept={acceptInvite}
        onDecline={declineInvite}
      />
    </div>
  );
};