import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSocket } from '@/context/SocketContext';
import { useAuth } from '@/context/AuthContext';
import { EVENTS } from '@/constants/events';
import { getErrorMessage } from '@/lib/errorMessages';

export const useLobby = () => {
  const { socket, onlineUsers: allUsers } = useSocket();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [invitationsReceived, setInvitationsReceived] = useState([]);
  const [errorToast, setErrorToast] = useState(null);

  // Filtrar al propio usuario de la lista de conectados.
  // Idealmente se compara por `id`, usamos `username` ya que es único.
  const onlineUsers = allUsers.filter(u => u.username !== user?.username);

  useEffect(() => {
    if (!socket) return;

    const handleInviteReceived = (payload) => {
      setInvitationsReceived(prev => [...prev, payload]);
    };

    const handleInviteDeclined = (payload) => {
      setErrorToast(`Invitación rechazada por ${payload.toUsername}`);
    };

    const handleInviteExpired = (payload) => {
      setInvitationsReceived(prev => prev.filter(inv => inv.inviteId !== payload.inviteId));
    };

    const handleError = (payload) => {
      setErrorToast(getErrorMessage(payload.code, payload.message));
    };

    const handleGameStarted = (payload) => {
      navigate(`/game/${payload.gameId}`);
    };

    socket.on(EVENTS.SERVER.LOBBY_INVITE_RECEIVED, handleInviteReceived);
    socket.on(EVENTS.SERVER.LOBBY_INVITE_DECLINED, handleInviteDeclined);
    socket.on(EVENTS.SERVER.LOBBY_INVITE_EXPIRED, handleInviteExpired);
    socket.on(EVENTS.SERVER.ERROR, handleError);
    socket.on(EVENTS.SERVER.GAME_STARTED, handleGameStarted);

    return () => {
      socket.off(EVENTS.SERVER.LOBBY_INVITE_RECEIVED, handleInviteReceived);
      socket.off(EVENTS.SERVER.LOBBY_INVITE_DECLINED, handleInviteDeclined);
      socket.off(EVENTS.SERVER.LOBBY_INVITE_EXPIRED, handleInviteExpired);
      socket.off(EVENTS.SERVER.ERROR, handleError);
      socket.off(EVENTS.SERVER.GAME_STARTED, handleGameStarted);
    };
  }, [socket, navigate]);

  const sendInvite = (toUserId) => {
    if (socket) {
      socket.emit(EVENTS.CLIENT.LOBBY_INVITE, { toUserId });
    }
  };

  const acceptInvite = (inviteId) => {
    if (socket) {
      socket.emit(EVENTS.CLIENT.LOBBY_INVITE_ACCEPT, { inviteId });
      setInvitationsReceived(prev => prev.filter(inv => inv.inviteId !== inviteId));
    }
  };

  const declineInvite = (inviteId) => {
    if (socket) {
      socket.emit(EVENTS.CLIENT.LOBBY_INVITE_DECLINE, { inviteId });
      setInvitationsReceived(prev => prev.filter(inv => inv.inviteId !== inviteId));
    }
  };

  return {
    onlineUsers,
    invitationsReceived,
    sendInvite,
    acceptInvite,
    declineInvite,
    errorToast,
    setErrorToast
  };
};
