import { ERROR_CODES } from '@/constants/events';

export const errorMessages = {
  [ERROR_CODES.UNAUTHORIZED]: 'No autorizado.',
  [ERROR_CODES.USER_OFFLINE]: 'El usuario está desconectado.',
  [ERROR_CODES.USER_BUSY]: 'El usuario está ocupado en otra partida.',
  [ERROR_CODES.INVITE_NOT_FOUND]: 'Invitación no encontrada.',
  [ERROR_CODES.INVITE_EXPIRED]: 'La invitación ha expirado.',
  [ERROR_CODES.GAME_NOT_FOUND]: 'Partida no encontrada.',
  [ERROR_CODES.NOT_A_PLAYER]: 'No eres jugador de esta partida.',
  [ERROR_CODES.NOT_YOUR_TURN]: 'No es tu turno.',
  [ERROR_CODES.INVALID_MOVE]: 'Movimiento inválido.',
  [ERROR_CODES.GAME_FINISHED]: 'La partida ha finalizado.',
};

export const getErrorMessage = (code, fallback = 'Ocurrió un error inesperado.') => {
  return errorMessages[code] || fallback;
};
