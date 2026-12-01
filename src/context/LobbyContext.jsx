import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSocket } from '@/hooks/useSocket';
import { EVENTS, LOBBY_ERROR_CODES } from '@/constants/events';
import { getErrorMessage } from '@/lib/errorMessages';
import { LobbyContext } from '@/context/contexts';

/**
 * Global lobby state (invitations) provider.
 *
 * Lives above the routes so the invitation queues survive navigation (e.g. a
 * player who finishes a game and lingers on the Game page still tracks incoming
 * invitations, and their "Ya invitado" buttons stay in sync). It also owns the
 * `game:started` redirect so a player is sent to the match from any page.
 */
export const LobbyProvider = ({ children }) => {
  const { socket } = useSocket();
  const navigate = useNavigate();

  // Incoming invitation queue (oldest first): { inviteId, fromUsername }.
  const [invitationsReceived, setInvitationsReceived] = useState([]);
  // Outgoing pending invitations: { inviteId, toUserId }.
  const [outgoingInvites, setOutgoingInvites] = useState([]);
  const [errorToast, setErrorToast] = useState(null);

  // Requests a full snapshot (incoming + outgoing) from the server.
  const requestInvitations = useCallback(() => {
    if (socket) {
      socket.emit(EVENTS.CLIENT.LOBBY_INVITATIONS_REQUEST);
    }
  }, [socket]);

  useEffect(() => {
    if (!socket) return undefined;

    const handleInviteReceived = (payload) => {
      setInvitationsReceived((prev) =>
        prev.some((inv) => inv.inviteId === payload.inviteId) ? prev : [...prev, payload]
      );
    };

    const handleInviteSent = (payload) => {
      setOutgoingInvites((prev) =>
        prev.some((inv) => inv.inviteId === payload.inviteId)
          ? prev
          : [...prev, { inviteId: payload.inviteId, toUserId: payload.toUserId }]
      );
    };

    const handleInviteDeclined = (payload) => {
      setOutgoingInvites((prev) => prev.filter((inv) => inv.inviteId !== payload.inviteId));
      if (payload.toUsername) {
        setErrorToast(`Invitación rechazada por ${payload.toUsername}`);
      }
    };

    const handleInviteExpired = (payload) => {
      setInvitationsReceived((prev) => prev.filter((inv) => inv.inviteId !== payload.inviteId));
      setOutgoingInvites((prev) => prev.filter((inv) => inv.inviteId !== payload.inviteId));
    };

    // Full snapshot: authoritative resync of both queues (on lobby entry and on
    // reconnect). This rescues a player who was invited while away.
    const handleInvitations = (payload) => {
      setInvitationsReceived(payload?.incoming ?? []);
      setOutgoingInvites(payload?.outgoing ?? []);
    };

    // Only surface lobby/invitation errors here; in-game errors are handled by
    // the Game page's own toast to avoid duplicates.
    const handleError = (payload) => {
      if (payload && LOBBY_ERROR_CODES.has(payload.code)) {
        setErrorToast(getErrorMessage(payload.code, payload.message));
      }
    };

    const handleGameStarted = (payload) => {
      // The invitation phase is over once a match starts; the server already
      // cancelled any pending invitation, but clearing here keeps the UI instant.
      setInvitationsReceived([]);
      setOutgoingInvites([]);
      navigate(`/game/${payload.gameId}`);
    };

    const handleConnect = () => requestInvitations();

    socket.on(EVENTS.SERVER.LOBBY_INVITE_RECEIVED, handleInviteReceived);
    socket.on(EVENTS.SERVER.LOBBY_INVITE_SENT, handleInviteSent);
    socket.on(EVENTS.SERVER.LOBBY_INVITE_DECLINED, handleInviteDeclined);
    socket.on(EVENTS.SERVER.LOBBY_INVITE_EXPIRED, handleInviteExpired);
    socket.on(EVENTS.SERVER.LOBBY_INVITATIONS, handleInvitations);
    socket.on(EVENTS.SERVER.ERROR, handleError);
    socket.on(EVENTS.SERVER.GAME_STARTED, handleGameStarted);
    socket.on('connect', handleConnect);

    // If the socket is already connected (e.g. provider mounted after connect),
    // request the snapshot right away.
    if (socket.connected) {
      requestInvitations();
    }

    return () => {
      socket.off(EVENTS.SERVER.LOBBY_INVITE_RECEIVED, handleInviteReceived);
      socket.off(EVENTS.SERVER.LOBBY_INVITE_SENT, handleInviteSent);
      socket.off(EVENTS.SERVER.LOBBY_INVITE_DECLINED, handleInviteDeclined);
      socket.off(EVENTS.SERVER.LOBBY_INVITE_EXPIRED, handleInviteExpired);
      socket.off(EVENTS.SERVER.LOBBY_INVITATIONS, handleInvitations);
      socket.off(EVENTS.SERVER.ERROR, handleError);
      socket.off(EVENTS.SERVER.GAME_STARTED, handleGameStarted);
      socket.off('connect', handleConnect);
    };
  }, [socket, navigate, requestInvitations]);

  const sendInviteTo = useCallback(
    (toUserId) => {
      // The server acks with lobby:invite:sent, which flips the button; we do
      // not add optimistically to avoid showing "Ya invitado" on a failed send.
      if (socket) {
        socket.emit(EVENTS.CLIENT.LOBBY_INVITE, { toUserId });
      }
    },
    [socket]
  );

  const acceptInvite = useCallback(
    (inviteId) => {
      if (socket) {
        socket.emit(EVENTS.CLIENT.LOBBY_INVITE_ACCEPT, { inviteId });
        setInvitationsReceived((prev) => prev.filter((inv) => inv.inviteId !== inviteId));
      }
    },
    [socket]
  );

  const declineInvite = useCallback(
    (inviteId) => {
      if (socket) {
        socket.emit(EVENTS.CLIENT.LOBBY_INVITE_DECLINE, { inviteId });
        setInvitationsReceived((prev) => prev.filter((inv) => inv.inviteId !== inviteId));
      }
    },
    [socket]
  );

  // Derive the set of user ids the current player already invited, so the
  // OnlineUsersList can render "Ya invitado" and disable the button.
  const invitedUserIds = useMemo(
    () => new Set(outgoingInvites.map((inv) => inv.toUserId)),
    [outgoingInvites]
  );

  const value = useMemo(
    () => ({
      invitationsReceived,
      outgoingInvites,
      invitedUserIds,
      sendInviteTo,
      acceptInvite,
      declineInvite,
      requestInvitations,
      errorToast,
      setErrorToast,
    }),
    [
      invitationsReceived,
      outgoingInvites,
      invitedUserIds,
      sendInviteTo,
      acceptInvite,
      declineInvite,
      requestInvitations,
      errorToast,
    ]
  );

  return <LobbyContext.Provider value={value}>{children}</LobbyContext.Provider>;
};
