import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Scoreboard } from '@/pages/Scoreboard';
import * as ApiModule from '@/lib/api';
import * as ReactRouterDom from 'react-router-dom';

vi.mock('@/lib/api');
vi.mock('react-router-dom', () => ({
  useNavigate: vi.fn(),
}));

const LEADERBOARD_RESPONSE = {
  leaderboard: [
    { username: 'playerX', wins: 4 },
    { username: 'playerO', wins: 1 },
  ],
};

describe('Scoreboard Page (Arrange, Act, Assert)', () => {
  let mockNavigate;

  beforeEach(() => {
    mockNavigate = vi.fn();
    vi.mocked(ReactRouterDom.useNavigate).mockReturnValue(mockNavigate);
  });

  it('renderiza el ranking ordenado devuelto por /scoreboard', async () => {
    // Arrange
    vi.mocked(ApiModule.apiCall).mockResolvedValue(LEADERBOARD_RESPONSE);

    // Act
    render(<Scoreboard />);

    // Assert
    await waitFor(() => {
      expect(screen.getByText('playerX')).toBeInTheDocument();
      expect(screen.getByText('playerO')).toBeInTheDocument();
    });
    expect(screen.getAllByText('1')[0]).toBeInTheDocument();
    expect(screen.getByText('4')).toBeInTheDocument();
    expect(ApiModule.apiCall).toHaveBeenCalledWith('/scoreboard');
  });

  it('muestra el estado vacio cuando no hay victorias registradas', async () => {
    // Arrange
    vi.mocked(ApiModule.apiCall).mockResolvedValue({ leaderboard: [] });

    // Act
    render(<Scoreboard />);

    // Assert
    await waitFor(() => {
      expect(screen.getByText('No hay registros con victorias en la tabla todavia.')).toBeInTheDocument();
    });
  });

  it('muestra un mensaje ante fallo de la API', async () => {
    // Arrange
    vi.mocked(ApiModule.apiCall).mockRejectedValue(new Error('network down'));

    // Act
    render(<Scoreboard />);

    // Assert
    await waitFor(() => {
      expect(screen.getByText('No se pudo cargar la tabla de lideres.')).toBeInTheDocument();
    });
  });
});
