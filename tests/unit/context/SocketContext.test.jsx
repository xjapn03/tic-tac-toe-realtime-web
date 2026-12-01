import React from 'react';
import { render, screen, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SocketProvider } from '@/context/SocketContext';
import { useSocket } from '@/hooks/useSocket';
import * as AuthHooksModule from '@/hooks/useAuth';
import * as SocketLib from '@/lib/socket';
import { EVENTS, ERROR_CODES } from '@/constants/events';

// Mocks
vi.mock('@/hooks/useAuth');
vi.mock('@/lib/socket');

const TestComponent = () => {
  const { status, onlineUsers } = useSocket();
  return (
    <div>
      <span data-testid="status">{status}</span>
      <span data-testid="users">{onlineUsers.length}</span>
    </div>
  );
};

describe('SocketContext (Arrange, Act, Assert)', () => {
  let mockSocket;
  let eventListeners;

  beforeEach(() => {
    eventListeners = {};
    mockSocket = {
      on: vi.fn((event, cb) => { eventListeners[event] = cb; }),
      off: vi.fn((event) => { delete eventListeners[event]; }),
      connect: vi.fn(),
      disconnect: vi.fn(),
    };
    
    vi.spyOn(SocketLib, 'createSocket').mockReturnValue(mockSocket);
    vi.spyOn(AuthHooksModule, 'useAuth').mockReturnValue({
      token: null,
      logout: vi.fn(),
    });
  });

  it('should disconnect and reset state when token is null', () => {
    // Arrange
    const wrapper = ({ children }) => <SocketProvider>{children}</SocketProvider>;

    // Act
    render(<TestComponent />, { wrapper });

    // Assert
    expect(screen.getByTestId('status')).toHaveTextContent('disconnected');
    expect(SocketLib.createSocket).not.toHaveBeenCalled();
  });

  it('should connect when token exists', () => {
    // Arrange
    vi.spyOn(AuthHooksModule, 'useAuth').mockReturnValue({
      token: 'fake-token',
      logout: vi.fn(),
    });
    const wrapper = ({ children }) => <SocketProvider>{children}</SocketProvider>;

    // Act
    render(<TestComponent />, { wrapper });

    // Assert
    expect(SocketLib.createSocket).toHaveBeenCalledWith('fake-token');
    expect(mockSocket.connect).toHaveBeenCalled();
    expect(screen.getByTestId('status')).toHaveTextContent('connecting');

    // Simulate connection success
    act(() => {
      eventListeners['connect']();
    });
    expect(screen.getByTestId('status')).toHaveTextContent('connected');
  });

  it('should handle UNAUTHORIZED connect_error and logout', () => {
    // Arrange
    const mockLogout = vi.fn();
    vi.spyOn(AuthHooksModule, 'useAuth').mockReturnValue({
      token: 'fake-token',
      logout: mockLogout,
    });
    const wrapper = ({ children }) => <SocketProvider>{children}</SocketProvider>;

    // Act
    render(<TestComponent />, { wrapper });
    
    act(() => {
      eventListeners['connect_error']({ message: ERROR_CODES.UNAUTHORIZED });
    });

    // Assert
    expect(screen.getByTestId('status')).toHaveTextContent('unauthorized');
    expect(mockLogout).toHaveBeenCalled();
    expect(mockSocket.disconnect).toHaveBeenCalled();
  });

  it('should update onlineUsers when users:online event is received', () => {
    // Arrange
    vi.spyOn(AuthHooksModule, 'useAuth').mockReturnValue({
      token: 'fake-token',
      logout: vi.fn(),
    });
    const wrapper = ({ children }) => <SocketProvider>{children}</SocketProvider>;

    // Act
    render(<TestComponent />, { wrapper });
    
    act(() => {
      eventListeners[EVENTS.SERVER.USERS_ONLINE]({
        users: [{ id: '1', username: 'A' }, { id: '2', username: 'B' }]
      });
    });

    // Assert
    expect(screen.getByTestId('users')).toHaveTextContent('2');
  });
});
