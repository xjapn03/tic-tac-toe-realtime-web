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

  it('muestra la CPU primero con estado "En línea" y un botón "Jugar"', () => {
    // Arrange
    const onInvite = vi.fn();
    render(
      <OnlineUsersList
        users={[
          { id: 'cpu', username: 'CPU', status: 'online', isBot: true },
          { id: 'u2', username: 'idle', status: 'online' },
        ]}
        onInvite={onInvite}
      />
    );

    // Assert: the CPU is the first entry and reads as available.
    const firstItem = screen.getAllByRole('listitem')[0];
    expect(firstItem).toHaveTextContent('CPU');
    expect(firstItem).toHaveTextContent('En línea');

    // Act
    const button = screen.getByRole('button', { name: 'Jugar' });
    expect(button).toBeEnabled();
    fireEvent.click(button);

    // Assert
    expect(onInvite).toHaveBeenCalledWith('cpu');
  });

  it('mantiene la CPU disponible aunque su estado sea "in_game"', () => {
    // Arrange
    const onInvite = vi.fn();
    render(
      <OnlineUsersList
        users={[{ id: 'cpu', username: 'CPU', status: 'in_game', isBot: true }]}
        onInvite={onInvite}
      />
    );

    // Act
    const button = screen.getByRole('button', { name: 'Jugar' });
    expect(button).toBeEnabled();
    fireEvent.click(button);

    // Assert
    expect(onInvite).toHaveBeenCalledWith('cpu');
  });

  it('muestra "Ya invitado" y deshabilita invitar para un jugador con invitación pendiente', () => {
    // Arrange
    const onInvite = vi.fn();
    render(
      <OnlineUsersList
        users={[{ id: 'u2', username: 'idle', status: 'online' }]}
        onInvite={onInvite}
        invitedUserIds={new Set(['u2'])}
      />
    );

    // Assert
    const button = screen.getByRole('button', { name: 'Ya invitado' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('title', 'Invitación pendiente enviada');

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
