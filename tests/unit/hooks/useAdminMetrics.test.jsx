import { renderHook, act, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useAdminMetrics } from '@/hooks/useAdminMetrics';
import * as SocketHooksModule from '@/hooks/useSocket';
import * as api from '@/lib/api';
import { EVENTS } from '@/constants/events';

vi.mock('@/lib/api', () => ({ apiCall: vi.fn() }));
vi.mock('@/hooks/useSocket');

const snapshot = (overrides = {}) => ({
  generatedAt: 1,
  users: { online: 2, inGame: 1, bots: 1, list: [] },
  games: { active: 1, list: [] },
  connections: { current: 3, total: 10 },
  events: { total: 5, perMinute: 2 },
  errors: { total: 1, recent: [] },
  ...overrides,
});

describe('useAdminMetrics', () => {
  let mockSocket;
  let eventListeners;

  beforeEach(() => {
    eventListeners = {};
    mockSocket = {
      connected: true,
      on: vi.fn((event, cb) => {
        eventListeners[event] = cb;
      }),
      off: vi.fn((event) => {
        delete eventListeners[event];
      }),
      emit: vi.fn(),
    };

    vi.mocked(SocketHooksModule.useSocket).mockReturnValue({ socket: mockSocket });
    api.apiCall.mockReset();
  });

  it('loads the initial snapshot from the REST endpoint', async () => {
    // Arrange
    api.apiCall.mockResolvedValue(snapshot({ connections: { current: 9, total: 99 } }));

    // Act
    const { result } = renderHook(() => useAdminMetrics());

    // Assert
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(api.apiCall).toHaveBeenCalledWith('/admin/stats');
    expect(result.current.metrics.connections.current).toBe(9);
  });

  it('subscribes on mount and replaces the metrics on admin:metrics', async () => {
    // Arrange
    api.apiCall.mockResolvedValue(snapshot());
    const { result } = renderHook(() => useAdminMetrics());
    await waitFor(() => expect(result.current.loading).toBe(false));

    // Assert: subscribed because the socket was already connected.
    expect(mockSocket.emit).toHaveBeenCalledWith(EVENTS.CLIENT.ADMIN_SUBSCRIBE);

    // Act: a live push arrives
    act(() => {
      eventListeners[EVENTS.SERVER.ADMIN_METRICS](snapshot({ users: { online: 7, inGame: 0, bots: 1, list: [] } }));
    });

    // Assert
    expect(result.current.metrics.users.online).toBe(7);
  });

  it('unsubscribes on unmount', async () => {
    // Arrange
    api.apiCall.mockResolvedValue(snapshot());
    const { unmount } = renderHook(() => useAdminMetrics());
    await waitFor(() => expect(api.apiCall).toHaveBeenCalled());

    // Act
    unmount();

    // Assert
    expect(mockSocket.emit).toHaveBeenCalledWith(EVENTS.CLIENT.ADMIN_UNSUBSCRIBE);
  });

  it('surfaces an error when the initial fetch fails', async () => {
    // Arrange
    api.apiCall.mockRejectedValue(new Error('boom'));

    // Act
    const { result } = renderHook(() => useAdminMetrics());

    // Assert
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBe('boom');
    expect(result.current.metrics).toBe(null);
  });
});
