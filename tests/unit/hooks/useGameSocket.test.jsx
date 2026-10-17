import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useGameSocket } from '@/hooks/useGameSocket';
import { EVENTS, ERROR_CODES } from '@/constants/events';
import * as ReactRouterDom from 'react-router-dom';

vi.mock('react-router-dom', () => ({
  useNavigate: vi.fn(),
}));

describe('useGameSocket Hook (Arrange, Act, Assert)', () => {
  let mockSocket;
  let eventListeners;
  let mockNavigate;

  const createMockSocket = ({ connected = true } = {}) => {
    eventListeners = {};
    return {
      connected,
      on: vi.fn((event, cb) => {
        eventListeners[event] = cb;
      }),
      off: vi.fn((event) => {
        delete eventListeners[event];
      }),
      emit: vi.fn(),
    };
  };

  beforeEach(() => {
    mockNavigate = vi.fn();
    vi.mocked(ReactRouterDom.useNavigate).mockReturnValue(mockNavigate);
  });

  it('emite game:rejoin al montar con socket conectado (evita condicion de carrera)', () => {
    // Arrange
    mockSocket = createMockSocket({ connected: true });

    // Act
    renderHook(() => useGameSocket(mockSocket, 'game-1'));

    // Assert
    expect(mockSocket.emit).toHaveBeenCalledWith(EVENTS.CLIENT.GAME_REJOIN, { gameId: 'game-1' });
  });

  it('no emite rejoin si el socket no esta conectado', () => {
    // Arrange
    mockSocket = createMockSocket({ connected: false });

    // Act
    renderHook(() => useGameSocket(mockSocket, 'game-1'));

    // Assert
    expect(mockSocket.emit).not.toHaveBeenCalled();
  });

  it('actualiza el estado del tablero al recibir game:state', () => {
    // Arrange
    mockSocket = createMockSocket();
    const { result } = renderHook(() => useGameSocket(mockSocket, 'game-1'));
    const state = { gameId: 'game-1', board: ['X', null, null], currentTurn: 'playerO' };

    // Act
    act(() => {
      eventListeners[EVENTS.SERVER.GAME_STATE](state);
    });

    // Assert
    expect(result.current.gameState).toEqual(state);
  });

  it('actualiza gameOverData al recibir game:over', () => {
    // Arrange
    mockSocket = createMockSocket();
    const { result } = renderHook(() => useGameSocket(mockSocket, 'game-1'));
    const over = { gameId: 'game-1', result: 'X_WIN', winner: 'playerX' };

    // Act
    act(() => {
      eventListeners[EVENTS.SERVER.GAME_OVER](over);
    });

    // Assert
    expect(result.current.gameOverData).toEqual(over);
  });

  it('emite game:move con makeMove durante la partida', () => {
    // Arrange
    mockSocket = createMockSocket();
    const { result } = renderHook(() => useGameSocket(mockSocket, 'game-1'));

    // Act
    act(() => {
      result.current.makeMove(4);
    });

    // Assert
    expect(mockSocket.emit).toHaveBeenCalledWith(EVENTS.CLIENT.GAME_MOVE, { gameId: 'game-1', position: 4 });
  });

  it('no emite game:move si la partida ya termino', () => {
    // Arrange
    mockSocket = createMockSocket();
    const { result } = renderHook(() => useGameSocket(mockSocket, 'game-1'));
    act(() => {
      eventListeners[EVENTS.SERVER.GAME_OVER]({ gameId: 'game-1', result: 'X_WIN', winner: 'playerX' });
    });
    mockSocket.emit.mockClear();

    // Act
    act(() => {
      result.current.makeMove(4);
    });

    // Assert
    expect(mockSocket.emit).not.toHaveBeenCalled();
  });

  it('emite game:leave y navega al lobby con leaveGame', () => {
    // Arrange
    mockSocket = createMockSocket();
    const { result } = renderHook(() => useGameSocket(mockSocket, 'game-1'));

    // Act
    act(() => {
      result.current.leaveGame();
    });

    // Assert
    expect(mockSocket.emit).toHaveBeenCalledWith(EVENTS.CLIENT.GAME_LEAVE, { gameId: 'game-1' });
    expect(mockNavigate).toHaveBeenCalledWith('/lobby');
  });

  it('no emite game:leave si la partida ya termino (evita error:event GAME_FINISHED)', () => {
    // Arrange
    mockSocket = createMockSocket();
    const { result } = renderHook(() => useGameSocket(mockSocket, 'game-1'));
    act(() => {
      eventListeners[EVENTS.SERVER.GAME_OVER]({ gameId: 'game-1', result: 'DRAW', winner: null });
    });
    mockSocket.emit.mockClear();

    // Act
    act(() => {
      result.current.leaveGame();
    });

    // Assert: no emite, pero si navega de vuelta al lobby
    expect(mockSocket.emit).not.toHaveBeenCalled();
    expect(mockNavigate).toHaveBeenCalledWith('/lobby');
  });

  it('expone lastError ante un error:event para el toast', () => {
    // Arrange
    mockSocket = createMockSocket();
    const { result } = renderHook(() => useGameSocket(mockSocket, 'game-1'));

    // Act
    act(() => {
      eventListeners[EVENTS.SERVER.ERROR]({ code: ERROR_CODES.NOT_YOUR_TURN, message: 'Not your turn' });
    });

    // Assert
    expect(result.current.lastError).toEqual({ code: ERROR_CODES.NOT_YOUR_TURN, message: 'Not your turn' });

    // Act 2: clearError se usa para el auto-dismiss
    act(() => {
      result.current.clearError();
    });
    expect(result.current.lastError).toBeNull();
  });
});
