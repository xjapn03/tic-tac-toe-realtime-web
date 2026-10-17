import React from 'react';
import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useLobby } from '@/hooks/useLobby';
import { LobbyProvider } from '@/context/LobbyContext';
import * as AuthHooksModule from '@/hooks/useAuth';
import * as SocketHooksModule from '@/hooks/useSocket';
import { EVENTS, ERROR_CODES } from '@/constants/events';
import * as ReactRouterDom from 'react-router-dom';

vi.mock('@/hooks/useAuth');
vi.mock('@/hooks/useSocket');
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, useNavigate: vi.fn() };
});

// The lobby state now lives in LobbyProvider; useLobby is a thin consumer.
// Tests render the provider (with mocked socket/auth/navigate) and read
// through the hook, exactly how the app wires it.
const wrapper = ({ children }) => <LobbyProvider>{children}</LobbyProvider>;

describe('useLobby Hook (Arrange, Act, Assert)', () => {
  let mockSocket;
  let eventListeners;
  let mockNavigate;

  beforeEach(() => {
    eventListeners = {};
    mockSocket = {
      connected: true,
      on: vi.fn((event, cb) => { eventListeners[event] = cb; }),
      off: vi.fn((event) => { delete eventListeners[event]; }),
      emit: vi.fn(),
    };
    mockNavigate = vi.fn();

    vi.mocked(ReactRouterDom.useNavigate).mockReturnValue(mockNavigate);

    vi.spyOn(AuthHooksModule, 'useAuth').mockReturnValue({
      user: { id: 'user-1', username: 'playerX' },
    });

    vi.spyOn(SocketHooksModule, 'useSocket').mockReturnValue({
      socket: mockSocket,
      onlineUsers: [
        { id: 'user-1', username: 'playerX' },
        { id: 'user-2', username: 'playerO' }
      ]
    });
  });

  it('should filter out the current user from onlineUsers', () => {
    // Arrange (in beforeEach)

    // Act
    const { result } = renderHook(() => useLobby(), { wrapper });

    // Assert
    expect(result.current.onlineUsers.length).toBe(1);
    expect(result.current.onlineUsers[0].username).toBe('playerO');
  });

  it('should request an invitations snapshot on mount', () => {
    // Arrange & Act
    renderHook(() => useLobby(), { wrapper });

    // Assert: the provider resyncs as soon as it connects.
    expect(mockSocket.emit).toHaveBeenCalledWith(EVENTS.CLIENT.LOBBY_INVITATIONS_REQUEST);
  });

  it('should handle incoming invitations and expiration', () => {
    // Arrange
    const { result } = renderHook(() => useLobby(), { wrapper });
    const invitePayload = { inviteId: 'inv-1', fromUsername: 'playerO' };

    // Act 1: Receive invite
    act(() => {
      eventListeners[EVENTS.SERVER.LOBBY_INVITE_RECEIVED](invitePayload);
    });

    // Assert 1
    expect(result.current.invitationsReceived.length).toBe(1);
    expect(result.current.invitationsReceived[0]).toEqual(invitePayload);

    // Act 2: Expire invite
    act(() => {
      eventListeners[EVENTS.SERVER.LOBBY_INVITE_EXPIRED]({ inviteId: 'inv-1' });
    });

    // Assert 2
    expect(result.current.invitationsReceived.length).toBe(0);
  });

  it('should replace both queues from a lobby:invitations snapshot', () => {
    // Arrange
    const { result } = renderHook(() => useLobby(), { wrapper });

    // Act: the player was invited while away and resyncs on lobby entry
    act(() => {
      eventListeners[EVENTS.SERVER.LOBBY_INVITATIONS]({
        incoming: [{ inviteId: 'inv-in', fromUserId: 'user-9', fromUsername: 'late' }],
        outgoing: [{ inviteId: 'inv-out', toUserId: 'user-2', toUsername: 'playerO' }],
      });
    });

    // Assert
    expect(result.current.invitationsReceived.length).toBe(1);
    expect(result.current.invitationsReceived[0].inviteId).toBe('inv-in');
    expect(result.current.invitedUserIds.has('user-2')).toBe(true);
  });

  it('should mark a user as invited on lobby:invite:sent and unmark on expired', () => {
    // Arrange
    const { result } = renderHook(() => useLobby(), { wrapper });

    // Act 1: server acks the sent invitation
    act(() => {
      eventListeners[EVENTS.SERVER.LOBBY_INVITE_SENT]({ inviteId: 'inv-1', toUserId: 'user-2' });
    });

    // Assert 1: button flips to "Ya invitado"
    expect(result.current.invitedUserIds.has('user-2')).toBe(true);

    // Act 2: the invitation expires
    act(() => {
      eventListeners[EVENTS.SERVER.LOBBY_INVITE_EXPIRED]({ inviteId: 'inv-1' });
    });

    // Assert 2: button unlocks again
    expect(result.current.invitedUserIds.has('user-2')).toBe(false);
  });
});

describe('useLobby actions and redirect', () => {
  let mockSocket;
  let eventListeners;
  let mockNavigate;

  beforeEach(() => {
    eventListeners = {};
    mockSocket = {
      connected: true,
      on: vi.fn((event, cb) => { eventListeners[event] = cb; }),
      off: vi.fn((event) => { delete eventListeners[event]; }),
      emit: vi.fn(),
    };
    mockNavigate = vi.fn();

    vi.mocked(ReactRouterDom.useNavigate).mockReturnValue(mockNavigate);

    vi.spyOn(AuthHooksModule, 'useAuth').mockReturnValue({
      user: { id: 'user-1', username: 'playerX' },
    });

    vi.spyOn(SocketHooksModule, 'useSocket').mockReturnValue({
      socket: mockSocket,
      onlineUsers: [
        { id: 'user-1', username: 'playerX' },
        { id: 'user-2', username: 'playerO' }
      ]
    });
  });

  it('should reveal the next queued invitation after declining the head', () => {
    // Arrange
    const { result } = renderHook(() => useLobby(), { wrapper });
    act(() => {
      eventListeners[EVENTS.SERVER.LOBBY_INVITE_RECEIVED]({ inviteId: 'inv-1', fromUsername: 'first' });
      eventListeners[EVENTS.SERVER.LOBBY_INVITE_RECEIVED]({ inviteId: 'inv-2', fromUsername: 'second' });
    });
    expect(result.current.invitationsReceived[0].inviteId).toBe('inv-1');

    // Act: decline the head
    act(() => {
      result.current.declineInvite('inv-1');
    });

    // Assert: the next invitation becomes the visible head
    expect(mockSocket.emit).toHaveBeenCalledWith(EVENTS.CLIENT.LOBBY_INVITE_DECLINE, { inviteId: 'inv-1' });
    expect(result.current.invitationsReceived.length).toBe(1);
    expect(result.current.invitationsReceived[0].inviteId).toBe('inv-2');
  });

  it('should emit accept invite and remove it from list', () => {
    // Arrange
    const { result } = renderHook(() => useLobby(), { wrapper });
    act(() => {
      eventListeners[EVENTS.SERVER.LOBBY_INVITE_RECEIVED]({ inviteId: 'inv-1' });
    });

    // Act
    act(() => {
      result.current.acceptInvite('inv-1');
    });

    // Assert
    expect(mockSocket.emit).toHaveBeenCalledWith(EVENTS.CLIENT.LOBBY_INVITE_ACCEPT, { inviteId: 'inv-1' });
    expect(result.current.invitationsReceived.length).toBe(0);
  });

  it('should emit lobby:invite via sendInviteTo without optimistic marking', () => {
    // Arrange
    const { result } = renderHook(() => useLobby(), { wrapper });

    // Act
    act(() => {
      result.current.sendInviteTo('user-2');
    });

    // Assert: no optimistic flip; the button flips on lobby:invite:sent.
    expect(mockSocket.emit).toHaveBeenCalledWith(EVENTS.CLIENT.LOBBY_INVITE, { toUserId: 'user-2' });
    expect(result.current.invitedUserIds.has('user-2')).toBe(false);
  });

  it('should remove the outgoing invite on decline and toast the username', () => {
    // Arrange
    const { result } = renderHook(() => useLobby(), { wrapper });
    act(() => {
      eventListeners[EVENTS.SERVER.LOBBY_INVITE_SENT]({ inviteId: 'inv-1', toUserId: 'user-2' });
    });
    expect(result.current.invitedUserIds.has('user-2')).toBe(true);

    // Act
    act(() => {
      eventListeners[EVENTS.SERVER.LOBBY_INVITE_DECLINED]({ inviteId: 'inv-1', toUsername: 'playerO' });
    });

    // Assert
    expect(result.current.invitedUserIds.has('user-2')).toBe(false);
    expect(result.current.errorToast).toBe('Invitación rechazada por playerO');
  });

  it('should navigate to game on game:started and clear queues', () => {
    // Arrange
    const { result } = renderHook(() => useLobby(), { wrapper });
    act(() => {
      eventListeners[EVENTS.SERVER.LOBBY_INVITE_RECEIVED]({ inviteId: 'inv-1' });
    });

    // Act
    act(() => {
      eventListeners[EVENTS.SERVER.GAME_STARTED]({ gameId: 'game-123' });
    });

    // Assert
    expect(mockNavigate).toHaveBeenCalledWith('/game/game-123');
    expect(result.current.invitationsReceived.length).toBe(0);
    expect(result.current.outgoingInvites.length).toBe(0);
  });

  it('should surface lobby invitation errors', () => {
    // Arrange
    const { result } = renderHook(() => useLobby(), { wrapper });

    // Act
    act(() => {
      eventListeners[EVENTS.SERVER.ERROR]({ code: ERROR_CODES.INVITE_EXPIRED });
    });

    // Assert
    expect(result.current.errorToast).toBe('La invitación ya venció.');
  });

  it('should surface INVITE_DUPLICATE for a repeated invite', () => {
    // Arrange
    const { result } = renderHook(() => useLobby(), { wrapper });

    // Act
    act(() => {
      eventListeners[EVENTS.SERVER.ERROR]({ code: ERROR_CODES.INVITE_DUPLICATE });
    });

    // Assert
    expect(result.current.errorToast).toBe('Ya tienes una invitación pendiente hacia este jugador.');
  });

  it('should ignore in-game errors (handled by the Game page toast)', () => {
    // Arrange
    const { result } = renderHook(() => useLobby(), { wrapper });

    // Act
    act(() => {
      eventListeners[EVENTS.SERVER.ERROR]({ code: ERROR_CODES.NOT_YOUR_TURN });
    });

    // Assert: not a lobby error, so the global lobby toast stays silent.
    expect(result.current.errorToast).toBe(null);
  });
});
