import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { OnlineUsersList } from '@/components/ui/OnlineUsersList';

describe('OnlineUsersList', () => {
  it('muestra "En partida" y deshabilita invitar para un jugador en partida', () => {
    // Arrange
    const onInvite = vi.fn();
    render(
      <OnlineUsersList
        users={[{ id: 'u1', username: 'busy', status: 'in_game' }]}
        onInvite={onInvite}
      />
    );

    // Assert
    expect(screen.getByText('En partida')).toBeInTheDocument();
    const button = screen.getByRole('button', { name: 'Invitar' });
    expect(button).toBeDisabled();

    // Act: clicking a disabled button must not invite.
    fireEvent.click(button);
    expect(onInvite).not.toHaveBeenCalled();
  });

  it('muestra "En línea" y permite invitar a un jugador disponible', () => {
    // Arrange
    const onInvite = vi.fn();
    render(
      <OnlineUsersList
        users={[{ id: 'u2', username: 'idle', status: 'online' }]}
        onInvite={onInvite}
      />
    );

    // Assert
    expect(screen.getByText('En línea')).toBeInTheDocument();
    const button = screen.getByRole('button', { name: 'Invitar' });
    expect(button).toBeEnabled();

    // Act
    fireEvent.click(button);
    expect(onInvite).toHaveBeenCalledWith('u2');
  });
});
