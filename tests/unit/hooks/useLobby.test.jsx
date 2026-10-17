import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useLobby } from '@/hooks/useLobby';
import * as AuthHooksModule from '@/hooks/useAuth';
import * as SocketHooksModule from '@/hooks/useSocket';
import { EVENTS, ERROR_CODES } from '@/constants/events';
import * as ReactRouterDom from 'react-router-dom';

vi.mock('@/hooks/useAuth');
vi.mock('@/hooks/useSocket');
vi.mock('react-router-dom', () => ({
  useNavigate: vi.fn(),
}));

describe('useLobby Hook (Arrange, Act, Assert)', () => {
  let mockSocket;
  let eventListeners;
  let mockNavigate;

  beforeEach(() => {
    eventListeners = {};
    mockSocket = {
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
    const { result } = renderHook(() => useLobby());

    // Assert
    expect(result.current.onlineUsers.length).toBe(1);
    expect(result.current.onlineUsers[0].username).toBe('playerO');
  });

  it('should handle incoming invitations and expiration', () => {
    // Arrange
    const { result } = renderHook(() => useLobby());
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

  it('should reveal the next queued invitation after declining the head', () => {
    // Arrange
    const { result } = renderHook(() => useLobby());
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
    const { result } = renderHook(() => useLobby());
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

  it('should navigate to game on game:started', () => {
    // Arrange
    renderHook(() => useLobby());

    // Act
    act(() => {
      eventListeners[EVENTS.SERVER.GAME_STARTED]({ gameId: 'game-123' });
    });

    // Assert
    expect(mockNavigate).toHaveBeenCalledWith('/game/game-123');
  });

  it('should handle errors', () => {
    // Arrange
    const { result } = renderHook(() => useLobby());

    // Act
    act(() => {
      eventListeners[EVENTS.SERVER.ERROR]({ code: ERROR_CODES.USER_BUSY });
    });

    // Assert
    expect(result.current.errorToast).toBe('El usuario está ocupado en otra partida.');
  });
});
