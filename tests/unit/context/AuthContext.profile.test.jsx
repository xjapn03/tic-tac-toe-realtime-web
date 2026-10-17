import React from 'react';
import { render, screen, act, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AuthProvider } from '@/context/AuthContext';
import { useAuth } from '@/hooks/useAuth';
import * as api from '@/lib/api';

vi.mock('@/lib/api', () => ({ apiCall: vi.fn() }));

const TestComponent = () => {
  const { user, updateUsername, deleteAccount } = useAuth();
  return (
    <div>
      <span data-testid="user">{user ? `${user.id}:${user.username}` : 'none'}</span>
      <button onClick={() => updateUsername('renamed')}>rename</button>
      <button onClick={() => deleteAccount()}>delete</button>
    </div>
  );
};

describe('AuthContext profile actions', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('actualiza el usuario y el token al renombrar', async () => {
    // Arrange: /auth/me mirrors the server state, which the rename rotates.
    localStorage.setItem('token', 'old-token');
    let serverUsername = 'old';
    api.apiCall.mockImplementation((endpoint) => {
      if (endpoint === '/auth/me') {
        return Promise.resolve({ user: { id: 'user-1', username: serverUsername } });
      }
      serverUsername = 'renamed';
      return Promise.resolve({
        token: 'new-token',
        user: { id: 'user-1', username: 'renamed' },
      });
    });

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );
    await waitFor(() => expect(screen.getByTestId('user')).toHaveTextContent('user-1:old'));

    // Act
    await act(async () => {
      screen.getByText('rename').click();
    });

    // Assert
    await waitFor(() => expect(screen.getByTestId('user')).toHaveTextContent('user-1:renamed'));
    expect(api.apiCall).toHaveBeenCalledWith('/users/me', {
      method: 'PUT',
      body: JSON.stringify({ username: 'renamed' }),
    });
    expect(localStorage.getItem('token')).toBe('new-token');
  });

  it('hace logout al eliminar la cuenta', async () => {
    // Arrange
    localStorage.setItem('token', 'some-token');
    api.apiCall.mockResolvedValue({ user: { id: 'user-1', username: 'player' } });

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );
    await waitFor(() => expect(screen.getByTestId('user')).toHaveTextContent('user-1:player'));

    // Act
    await act(async () => {
      screen.getByText('delete').click();
    });

    // Assert
    await waitFor(() => expect(screen.getByTestId('user')).toHaveTextContent('none'));
    expect(api.apiCall).toHaveBeenCalledWith('/users/me', { method: 'DELETE' });
    expect(localStorage.getItem('token')).toBeNull();
  });
});
