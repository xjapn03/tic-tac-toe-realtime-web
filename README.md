# Tic-Tac-Toe Realtime — Web

![CI](https://github.com/xjapn03/tic-tac-toe-realtime-web/actions/workflows/ci.yml/badge.svg)
![License](https://img.shields.io/badge/License-MIT-green.svg)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-4.8-010101?logo=socket.io&logoColor=white)

Single-page client for a **realtime Tic-Tac-Toe** game. Built with React 19, Vite and Socket.IO, it talks to the [Tic-Tac-Toe Realtime API](https://github.com/xjapn03/tic-tac-toe-realtime-api).

## Overview

The app covers authentication, lobby and invitations, the live game board (human vs human or vs CPU), a scoreboard and an admin dashboard. JWT is sent on REST calls and during the socket handshake; realtime events keep the board in sync.

## Features

- **Authentication:** login/register with JWT stored client-side and attached to API calls and socket auth.
- **Lobby:** online users, invitations and game creation.
- **Live game:** board updates over Socket.IO, turn handling, CPU opponent and game-over flow.
- **Scoreboard:** rankings backed by the API.
- **Admin:** metrics dashboard for allowlisted administrators.
- **Resilience:** reconnect handling aligned with the backend grace window.
- **Testing:** Vitest unit tests; ESLint via Oxlint.

## Tech stack

| Area | Technology |
|---|---|
| Framework | React 19 |
| Build | Vite 8 |
| Routing | React Router 7 |
| Styling | Tailwind CSS 4 |
| Real-time | socket.io-client 4.8 |
| Testing | Vitest |
| Lint | Oxlint |

## Getting started

### Prerequisites
- Node.js 22+
- The API running locally (see the backend README)

### Local

```bash
cp .env.example .env      # VITE_API_URL, VITE_SOCKET_URL
npm ci
npm run dev               # http://localhost:5173
```

### Docker

```bash
docker build -t tic-tac-toe-realtime-web .
docker run --rm -p 8080:80 tic-tac-toe-realtime-web
```

## Testing

```bash
npm test
npm run lint
```

## CI/CD

- `.github/workflows/ci.yml` — installs, runs Vitest, builds the production bundle and uploads `dist` as an artifact.
- `.github/workflows/release.yml` — on `v*` tags, builds the bundle, zips it and publishes a GitHub Release with generated notes.

## Project structure

```
src/
├── pages/        Login, Register, Lobby, Game, Scoreboard, Admin
├── components/   board, lobby, layout and UI pieces
├── context/      AuthContext, SocketContext
├── hooks/        data and socket hooks
├── lib/          API and helpers
├── constants/    shared constants
└── layouts/      app shell
```

## Contributors

See [CONTRIBUTORS.md](./CONTRIBUTORS.md).

## License

MIT — see [LICENSE](./LICENSE).
