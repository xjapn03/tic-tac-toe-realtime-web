import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { SocketProvider, useSocket } from '@/context/SocketContext';

// Dummy component to test context values
const TestComponent = () => {
  const { socket, connected } = useSocket();
  return (
    <div>
      <span data-testid="connected">{connected ? 'Yes' : 'No'}</span>
      <span data-testid="socket">{socket ? 'Exists' : 'Null'}</span>
    </div>
  );
};

describe('SocketContext', () => {
  it('should provide default socket state', () => {
    // Arrange
    const wrapper = ({ children }) => <SocketProvider>{children}</SocketProvider>;

    // Act
    render(<TestComponent />, { wrapper });

    // Assert
    expect(screen.getByTestId('connected')).toHaveTextContent('No');
    expect(screen.getByTestId('socket')).toHaveTextContent('Null');
  });
});
