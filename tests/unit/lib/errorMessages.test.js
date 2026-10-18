import { describe, it, expect } from 'vitest';
import { getErrorMessage } from '@/lib/errorMessages';
import { ERROR_CODES } from '@/constants/events';

describe('getErrorMessage', () => {
  it('traduce INVALID_MOVE a "Es turno del otro jugador."', () => {
    expect(getErrorMessage(ERROR_CODES.INVALID_MOVE)).toBe('Es turno del otro jugador.');
  });

  it('traduce NOT_YOUR_TURN a "Es turno del otro jugador."', () => {
    expect(getErrorMessage(ERROR_CODES.NOT_YOUR_TURN)).toBe('Es turno del otro jugador.');
  });

  it('traduce USER_IN_GAME', () => {
    expect(getErrorMessage(ERROR_CODES.USER_IN_GAME)).toBe('El jugador está en una partida.');
  });

  it('traduce INVITE_NOT_HEAD', () => {
    expect(getErrorMessage(ERROR_CODES.INVITE_NOT_HEAD)).toBe(
      'Atiende primero la invitación más antigua.'
    );
  });

  it('traduce INVITE_EXPIRED a "La invitación ya venció."', () => {
    expect(getErrorMessage(ERROR_CODES.INVITE_EXPIRED)).toBe('La invitación ya venció.');
  });

  it('traduce INVITE_DUPLICATE', () => {
    expect(getErrorMessage(ERROR_CODES.INVITE_DUPLICATE)).toBe(
      'Ya tienes una invitación pendiente hacia este jugador.'
    );
  });

  it('usa el fallback para codigos desconocidos', () => {
    expect(getErrorMessage('NOPE', 'fallback')).toBe('fallback');
  });
});
