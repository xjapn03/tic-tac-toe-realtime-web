import { ERROR_CODES } from '@/constants/events';

export const errorMessages = {
  [ERROR_CODES.UNAUTHORIZED]: 'No autorizado.',
  [ERROR_CODES.USER_OFFLINE]: 'El usuario está desconectado.',
  [ERROR_CODES.USER_IN_GAME]: 'El jugador está en una partida.',
  [ERROR_CODES.INVITE_NOT_FOUND]: 'Invitación no encontrada.',
  [ERROR_CODES.INVITE_EXPIRED]: 'La invitación ya venció.',
  [ERROR_CODES.INVITE_NOT_HEAD]: 'Atiende primero la invitación más antigua.',
  [ERROR_CODES.INVITE_DUPLICATE]: 'Ya tienes una invitación pendiente hacia este jugador.',
  [ERROR_CODES.GAME_NOT_FOUND]: 'Partida no encontrada.',
  [ERROR_CODES.NOT_A_PLAYER]: 'No eres jugador de esta partida.',
  [ERROR_CODES.NOT_YOUR_TURN]: 'Es turno del otro jugador.',
  [ERROR_CODES.INVALID_MOVE]: 'Es turno del otro jugador.',
  [ERROR_CODES.GAME_FINISHED]: 'La partida ha finalizado.',
};

export const getErrorMessage = (code, fallback = 'Ocurrió un error inesperado.') => {
  return errorMessages[code] || fallback;
};
