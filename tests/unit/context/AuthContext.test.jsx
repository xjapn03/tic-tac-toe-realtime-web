import React from 'react';
import { render, screen, act, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AuthProvider } from '@/context/AuthContext';
import { useAuth } from '@/hooks/useAuth';
import * as api from '@/lib/api';

vi.mock('@/lib/api', () => ({ apiCall: vi.fn() }));

const TestComponent = () => {
  const { user, login } = useAuth();
  return (
    <div>
      <span data-testid="user">{user ? `${user.id}:${user.username}` : 'none'}</span>
      <button onClick={() => login('playerX', 'secretpassword')}>login</button>
    </div>
  );
};

describe('AuthContext', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('stores both id and username after login', async () => {
    // Arrange
    api.apiCall.mockResolvedValue({
      token: 'token-123',
      user: { id: 'user-1', username: 'playerX' },
    });
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    // Act
    await act(async () => {
      screen.getByText('login').click();
    });

    // Assert
    await waitFor(() => {
      expect(screen.getByTestId('user')).toHaveTextContent('user-1:playerX');
    });
    expect(localStorage.getItem('token')).toBe('token-123');
  });

  it('hydrates the user from /auth/me when a token already exists (F5)', async () => {
    // Arrange
    localStorage.setItem('token', 'existing-token');
    api.apiCall.mockResolvedValue({ user: { id: 'user-2', username: 'playerO' } });

    // Act
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    // Assert
    await waitFor(() => {
      expect(screen.getByTestId('user')).toHaveTextContent('user-2:playerO');
    });
    expect(api.apiCall).toHaveBeenCalledWith('/auth/me');
  });
});
