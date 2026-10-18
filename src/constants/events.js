/**
 * WebSocket Events Contract.
 * Copy of backend contract (docs/EVENTS.md). Do not diverge.
 * Defines all event names used in the application.
 */
export const EVENTS = Object.freeze({
  CLIENT: {
    LOBBY_INVITE: 'lobby:invite',
    LOBBY_INVITE_ACCEPT: 'lobby:invite:accept',
    LOBBY_INVITE_DECLINE: 'lobby:invite:decline',
    LOBBY_INVITATIONS_REQUEST: 'lobby:invitations:request',
    GAME_MOVE: 'game:move',
    GAME_LEAVE: 'game:leave',
    GAME_REJOIN: 'game:rejoin',
    ADMIN_SUBSCRIBE: 'admin:subscribe',
    ADMIN_UNSUBSCRIBE: 'admin:unsubscribe',
  },
  SERVER: {
    USERS_ONLINE: 'users:online',
    LOBBY_INVITE_RECEIVED: 'lobby:invite:received',
    LOBBY_INVITE_SENT: 'lobby:invite:sent',
    LOBBY_INVITE_DECLINED: 'lobby:invite:declined',
    LOBBY_INVITE_EXPIRED: 'lobby:invite:expired',
    LOBBY_INVITATIONS: 'lobby:invitations',
    GAME_STARTED: 'game:started',
    GAME_STATE: 'game:state',
    GAME_OVER: 'game:over',
    ADMIN_METRICS: 'admin:metrics',
    ERROR: 'error:event',
  },
});

/**
 * Common error codes for ERROR event.
 */
export const ERROR_CODES = Object.freeze({
  UNAUTHORIZED: 'UNAUTHORIZED',
  USER_OFFLINE: 'USER_OFFLINE',
  USER_IN_GAME: 'USER_IN_GAME',
  INVITE_NOT_FOUND: 'INVITE_NOT_FOUND',
  INVITE_EXPIRED: 'INVITE_EXPIRED',
  INVITE_NOT_HEAD: 'INVITE_NOT_HEAD',
  INVITE_DUPLICATE: 'INVITE_DUPLICATE',
  GAME_NOT_FOUND: 'GAME_NOT_FOUND',
  NOT_A_PLAYER: 'NOT_A_PLAYER',
  NOT_YOUR_TURN: 'NOT_YOUR_TURN',
  INVALID_MOVE: 'INVALID_MOVE',
  GAME_FINISHED: 'GAME_FINISHED',
});

/**
 * Error codes that belong to the invitation flow (lobby). The global lobby
 * toast only surfaces these so in-game errors are left exclusively to the
 * Game page's own toast (avoiding double notifications).
 */
export const LOBBY_ERROR_CODES = new Set([
  ERROR_CODES.USER_OFFLINE,
  ERROR_CODES.USER_IN_GAME,
  ERROR_CODES.INVITE_NOT_FOUND,
  ERROR_CODES.INVITE_EXPIRED,
  ERROR_CODES.INVITE_NOT_HEAD,
  ERROR_CODES.INVITE_DUPLICATE,
]);

// Typedefs for the payloads

/**
 * @typedef {object} LobbyInvitePayload
 * @property {string} toUserId - ID of the user being invited.
 */

/**
 * @typedef {object} InviteResponsePayload
 * @property {string} inviteId - ID of the invitation.
 */

/**
 * @typedef {object} InviteExpiredPayload
 * @property {string} inviteId - ID of the expired invitation.
 */

/**
 * @typedef {object} ErrorPayload
 * @property {string} code - The error code (from ERROR_CODES).
 * @property {string} message - Human-readable error message.
 */

/**
 * @typedef {object} GameMovePayload
 * @property {string} gameId - ID of the game.
 * @property {number} position - Position of the move (0-8).
 */

/**
 * @typedef {object} UsersOnlinePayload
 * @property {Array<{id: string, username: string, status: 'online'|'in_game', isBot?: boolean}>} users - List of currently online users and their presence status. The CPU is always first with `isBot: true`.
 */

/**
 * @typedef {object} GameStartedPayload
 * @property {string} gameId - ID of the new game.
 * @property {string} playerX - Username of player X.
 * @property {string} playerO - Username of player O.
 */

/**
 * @typedef {object} GameStatePayload
 * @property {string} gameId - ID of the game.
 * @property {Array<string|null>} board - Current state of the board.
 * @property {string} currentTurn - Username of the player whose turn it is.
 */

/**
 * @typedef {object} GameOverPayload
 * @property {string} gameId - ID of the game.
 * @property {string} result - 'X_WIN', 'O_WIN', 'DRAW' or 'ABANDON'.
 * @property {string|null} winner - Username of the winner, or null if draw.
 */

/**
 * @typedef {object} AdminMetricsPayload
 * @property {number} generatedAt - Epoch ms when the snapshot was built.
 * @property {{online: number, inGame: number, bots: number, list: Array<{id: string, username: string, status: 'online'|'in_game', isBot?: boolean}>}} users - Presence summary. `online`/`inGame` count humans only; the CPU is in `list` with `isBot: true`.
 * @property {{active: number, list: Array<{id: string, playerX: object, playerO: object, startedAt: string|Date, isBot: boolean}>}} games - Active games summary.
 * @property {{current: number, total: number}} connections - Open sockets vs cumulative connections.
 * @property {{total: number, perMinute: number}} events - Cumulative events and the current per-minute rate.
 * @property {{total: number, recent: Array<{at: number, source: 'rest'|'socket', status: number|null, code: string|null, method: string|null, url: string|null, message: string|null}>}} errors - Error summary; never contains sensitive data.
 */
