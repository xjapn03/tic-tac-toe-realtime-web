import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AdminRoute } from '@/components/AdminRoute';
import * as AuthHooksModule from '@/hooks/useAuth';

vi.mock('@/hooks/useAuth');

const renderAtAdmin = () =>
  render(
    <MemoryRouter initialEntries={['/admin']}>
      <Routes>
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <div>ADMIN PANEL</div>
            </AdminRoute>
          }
        />
        <Route path="/lobby" element={<div>LOBBY</div>} />
        <Route path="/login" element={<div>LOGIN</div>} />
      </Routes>
    </MemoryRouter>
  );

describe('AdminRoute', () => {
  beforeEach(() => {
    vi.mocked(AuthHooksModule.useAuth).mockReset();
  });

  it('redirects to login when there is no token', () => {
    // Arrange
    vi.mocked(AuthHooksModule.useAuth).mockReturnValue({ token: null, user: null });

    // Act
    renderAtAdmin();

    // Assert
    expect(screen.getByText('LOGIN')).toBeInTheDocument();
    expect(screen.queryByText('ADMIN PANEL')).not.toBeInTheDocument();
  });

  it('redirects a non-admin to the lobby', () => {
    // Arrange
    vi.mocked(AuthHooksModule.useAuth).mockReturnValue({
      token: 'jwt',
      user: { id: 'u1', username: 'player', isAdmin: false },
    });

    // Act
    renderAtAdmin();

    // Assert
    expect(screen.getByText('LOBBY')).toBeInTheDocument();
    expect(screen.queryByText('ADMIN PANEL')).not.toBeInTheDocument();
  });

  it('renders the panel for an admin', () => {
    // Arrange
    vi.mocked(AuthHooksModule.useAuth).mockReturnValue({
      token: 'jwt',
      user: { id: 'u1', username: 'root', isAdmin: true },
    });

    // Act
    renderAtAdmin();

    // Assert
    expect(screen.getByText('ADMIN PANEL')).toBeInTheDocument();
  });

  it('renders nothing while the profile is still hydrating', () => {
    // Arrange: token present but no user yet
    vi.mocked(AuthHooksModule.useAuth).mockReturnValue({ token: 'jwt', user: null });

    // Act
    renderAtAdmin();

    // Assert: neither redirected nor rendered
    expect(screen.queryByText('ADMIN PANEL')).not.toBeInTheDocument();
    expect(screen.queryByText('LOBBY')).not.toBeInTheDocument();
    expect(screen.queryByText('LOGIN')).not.toBeInTheDocument();
  });
});
