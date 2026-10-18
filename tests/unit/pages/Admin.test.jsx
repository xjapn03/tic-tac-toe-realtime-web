import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Admin } from '@/pages/Admin';
import { useAdminMetrics } from '@/hooks/useAdminMetrics';
import * as SocketHooksModule from '@/hooks/useSocket';
import * as ReactRouterDom from 'react-router-dom';

vi.mock('@/hooks/useAdminMetrics');
vi.mock('@/hooks/useSocket');
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, useNavigate: vi.fn() };
});

const metrics = {
  users: {
    online: 3,
    inGame: 1,
    bots: 1,
    list: [
      { id: 'cpu', username: 'CPU', status: 'online', isBot: true },
      { id: 'u2', username: 'playerO', status: 'in_game' },
    ],
  },
  games: {
    active: 1,
    list: [{ id: 'g1', playerX: { id: 'u1', username: 'playerX' }, playerO: { id: 'cpu', username: 'CPU' }, isBot: true, startedAt: '2026-01-01T00:00:00.000Z' }],
  },
  connections: { current: 4, total: 12 },
  events: { total: 8, perMinute: 3 },
  errors: {
    total: 1,
    recent: [{ at: '2026-01-01T00:00:00.000Z', source: 'socket', code: 'BAD_MOVE', message: 'Movimiento inválido' }],
  },
};

describe('Admin page', () => {
  beforeEach(() => {
    vi.mocked(ReactRouterDom.useNavigate).mockReturnValue(vi.fn());
    vi.mocked(SocketHooksModule.useSocket).mockReturnValue({ status: 'connected' });
  });

  it('shows a loader while there is no snapshot yet', () => {
    // Arrange
    vi.mocked(useAdminMetrics).mockReturnValue({ metrics: null, loading: true, error: null });

    // Act
    render(<Admin />);

    // Assert
    expect(screen.getByText('Cargando métricas...')).toBeInTheDocument();
  });

  it('renders the metrics, players, games and errors', () => {
    // Arrange
    vi.mocked(useAdminMetrics).mockReturnValue({ metrics, loading: false, error: null });

    // Act
    render(<Admin />);

    // Assert: summary counters
    expect(screen.getByText('Usuarios conectados')).toBeInTheDocument();
    expect(screen.getAllByText('Partidas activas').length).toBeGreaterThan(0);

    // CPU is flagged in the players list and the games table
    expect(screen.getAllByText('CPU').length).toBeGreaterThan(0);
    expect(screen.getAllByText('En partida').length).toBeGreaterThan(0);

    // active games and recent errors
    expect(screen.getByText('playerX')).toBeInTheDocument();
    expect(screen.getByText('Movimiento inválido')).toBeInTheDocument();
  });

  it('shows the error message when the panel could not load', () => {
    // Arrange
    vi.mocked(useAdminMetrics).mockReturnValue({ metrics: null, loading: false, error: 'Sin permisos' });

    // Act
    render(<Admin />);

    // Assert
    expect(screen.getByText('Sin permisos')).toBeInTheDocument();
  });
});
