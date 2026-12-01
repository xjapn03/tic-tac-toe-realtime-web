# Redes2 Capstone - Frontend

![React](https://img.shields.io/badge/react-19.2.8-blue) ![Vite](https://img.shields.io/badge/vite-8.3.0-purple) ![Socket.io](https://img.shields.io/badge/socket.io-4.8.4-black)

Este repositorio contiene la aplicación cliente (Frontend) del proyecto final (Capstone) para la materia **Redes de Computadoras 2** en **Jala University**. Se trata de un cliente Single Page Application (SPA) diseñado para integrarse con el [repositorio backend hermano](../redes2-capstone-backend) y demostrar conceptos de comunicación en tiempo real, seguridad web y análisis de protocolos.

## Objetivos Académicos

| Concepto de la Materia | Dónde se demuestra en el Frontend |
| :--- | :--- |
| **WebSockets** | Conexión persistente mediante `socket.io-client` y manejo de eventos bidireccionales. |
| **JWT en Cliente** | Almacenamiento local del token y envío explícito en la cabecera HTTP y payload de autenticación WS. |
| **TLS vía Proxy** | La aplicación se sirve detrás de un proxy Nginx (TLS), cifrando el tráfico de red. |
| **Análisis con Wireshark** | Preparado para capturar el *upgrade* HTTP a WebSocket y observar payloads. |
| **Docker / capstone_net** | Containerización *multi-stage* y despliegue dentro de una subred aislada compartida con el backend. |

## Stack Tecnológico

Versiones exactas según `package.json`:

*   **React**: `^19.2.8`
*   **Vite**: `^8.3.0`
*   **TailwindCSS**: `^4.3.3` (para Vite)
*   **React Router DOM**: `^7.18.4`
*   **Socket.IO Client**: `^4.8.4`
*   **Vitest**: `^5.0.2`
*   **Oxlint**: `^1.81.0` (sustituto rápido de ESLint para frontend)

## Arquitectura

### Diagrama de Contenedores

```mermaid
flowchart LR
    Browser[Navegador Web]
    
    subgraph capstone_net [Red Docker: capstone_net]
        Proxy[Proxy Nginx TLS\n:443]
        FE[Frontend Nginx\nSPA estática]
        BE[Backend Express\nREST + Socket.IO]
        DB[(PostgreSQL)]
    end

    Browser -- HTTPS / WSS --> Proxy
    Proxy -- HTTP --> FE
    Proxy -- HTTP / WS --> BE
    BE -- TCP/5432 --> DB
```

*Este diagrama muestra el flujo de la red aislada `capstone_net` definida en Docker Compose, en la cual Nginx actúa como Proxy Reverso TLS para servir estáticos y enrutar tráfico dinámico hacia Express.*

### Componentes de React

```mermaid
flowchart TD
    App["App.jsx\nEntry Point"]
    
    subgraph Contexts ["Proveedores de Contexto"]
        AuthCtx["AuthContext\n(Manejo de JWT)"]
        SockCtx["SocketContext\n(Manejo de WS)"]
    end
    
    subgraph Pages ["Páginas"]
        Login["Login.jsx"]
        Register["Register.jsx"]
        Lobby["Lobby.jsx\n(Usuarios e Invitaciones)"]
        Game["Game.jsx\n(Tablero + vs CPU)"]
        Scoreboard["Scoreboard.jsx\n(Ranking)"]
        Admin["Admin.jsx\n(Panel admin)"]
    end
    
    subgraph Hooks ["Hooks Personalizados"]
        useAuth["useAuth"]
        useSocket["useSocket"]
        useLobby["useLobby"]
        useGame["useGameSocket"]
        useAdmin["useAdminMetrics"]
    end
    
    App --> AuthCtx
    AuthCtx --> SockCtx
    SockCtx --> Pages
    
    Login --> useAuth
    Lobby --> useLobby
    Lobby --> useAuth
    Lobby --> useSocket
    
    Game -.-> useGame
    Game -.-> useSocket
    Admin --> useAdmin
```

*Este diagrama muestra la estructura de componentes. El punto de entrada `App` envuelve la aplicación en los contextos de Autenticación y WebSockets, proveyendo un estado global reactivo a las páginas y custom hooks.*

### Mapa de Rutas

```mermaid
flowchart TD
    Router(("React Router"))
    
    Pub["Rutas Públicas"]
    Priv["Rutas Protegidas\n(ProtectedRoute)"]
    
    Router --> Pub
    Router --> Priv
    
    Pub --> Login["/login"]
    Pub --> Register["/register"]
    
    Priv --> Root["/ (Redirige a /lobby)"]
    Priv --> Lobby["/lobby"]
    Priv --> Game["/game/:gameId"]
    Priv --> Scoreboard["/scoreboard"]
    Priv --> Profile["/profile"]
    Priv --> Admin["/admin (solo admin)"]
```

*Aquí visualizamos el sistema de enrutamiento. Las rutas protegidas requieren de un JWT válido en el `AuthContext` (verificado por el wrapper `ProtectedRoute`); de lo contrario, el usuario es redirigido al `/login`.*

## Flujos

### Registro y Login

```mermaid
sequenceDiagram
    participant User as Usuario
    participant UI as Login.jsx
    participant API as lib/api.js
    participant Auth as AuthContext
    participant BE as Backend REST

    User->>UI: Ingresa credenciales
    UI->>API: login(credentials)
    API->>BE: POST /api/auth/login
    BE-->>API: 200 OK + { token, user }
    API-->>UI: Retorna datos
    UI->>Auth: login(user, token)
    Auth->>Auth: Guarda en localStorage
    Auth-->>UI: Estado actualizado
```

*Este flujo detalla la obtención de credenciales a través de una petición REST POST, donde una vez validado, el token JWT devuelto se guarda localmente y nutre al contexto global de autenticación.*

### Handshake WebSocket

```mermaid
sequenceDiagram
    participant UI as ProtectedRoute
    participant Sock as SocketContext
    participant IO as socket.io-client
    participant BE as Backend (EventBus)

    UI->>Sock: Monta SocketProvider (token)
    Sock->>IO: io(url, { auth: { token } })
    IO->>BE: HTTP Upgrade Request + JWT
    
    alt Token Inválido o Ausente
        BE-->>IO: connect_error (UNAUTHORIZED)
        IO-->>Sock: Evento 'connect_error'
        Sock->>Sock: setStatus('unauthorized')
        Sock->>Auth: logout()
    else Token Válido
        BE-->>IO: 101 Switching Protocols
        IO-->>Sock: Evento 'connect'
        Sock->>Sock: setStatus('connected')
    end
```

*El proceso de handshake muestra cómo el `SocketContext` provee el JWT al backend. Ante una falta de token válido, el servidor responde con un error `UNAUTHORIZED` cortando la conexión inmediatamente y deslogueando al cliente.*

### Lobby e Invitaciones

```mermaid
sequenceDiagram
    participant P1 as Jugador 1
    participant P2 as Jugador 2
    participant BE as Backend

    P2->>BE: Conecta (users:online)
    BE-->>P1: users:online (Actualiza UI)
    
    P1->>BE: lobby:invite { toUserId }
    BE-->>P2: lobby:invite:received { inviteId, from }
    
    alt Acepta
        P2->>BE: lobby:invite:accept { inviteId }
        BE-->>P1: game:started { gameId }
        BE-->>P2: game:started { gameId }
        P1->>P1: Navega a /game/:gameId
        P2->>P2: Navega a /game/:gameId
    else Rechaza
        P2->>BE: lobby:invite:decline { inviteId }
        BE-->>P1: lobby:invite:declined { inviteId }
    else Expira
        BE-->>P1: lobby:invite:expired { inviteId }
        BE-->>P2: lobby:invite:expired { inviteId }
    end
```

*Aquí podemos observar la lógica reactiva del Lobby: los usuarios ven el estado en tiempo real (users:online) y el backend actúa como broker (intermediario) para cursar invitaciones, su aceptación, declive y expiración.*

### Juego

```mermaid
sequenceDiagram
    participant P1 as Jugador X
    participant P2 as Jugador O / CPU
    participant BE as Backend (Authority)

    P1->>BE: game:move { gameId, position }
    BE->>BE: Valida movimiento y turno (TicTacToeEngine)
    BE-->>P1: game:state { board, currentTurn }
    BE-->>P2: game:state { board, currentTurn }
    Note over P2,BE: Si es turno del CPU, el servidor agenda su jugada
    BE-->>P1: game:over { result, winner }
    BE-->>P2: game:over { result, winner }
```

*Flujo real del tablero (implementado). Demuestra el paradigma "Server is the Authority": los clientes solo reportan su jugada y esperan el estado calculado por el backend. El CPU juega como un `playerO` más, movido por el servidor (opcional #11 / T-17).*

## Diagrama de Estados (SocketContext)

```mermaid
stateDiagram-v2
    [*] --> disconnected: Token nulo / Inicial
    
    disconnected --> connecting: Provee Token válido
    connecting --> connected: WS Handshake Exitoso
    connecting --> unauthorized: connect_error (UNAUTHORIZED)
    connecting --> disconnected: connect_error genérico
    
    connected --> disconnected: Desconexión de red / logout()
    unauthorized --> [*]: Limpia token y fuerza logout
```

*El diagrama de estado de la conexión Socket ilustra cómo transiciona el indicador visual de red (`ConnectionBadge`) y reacciona a los problemas de red o a un token revocado.*

## Contrato de Eventos

> **Nota Crítica:** El archivo `src/constants/events.js` es una **copia exacta** del contrato definido en el backend. No debe divergir.
> Consulta la [documentación de API del Backend](../redes2-capstone-backend/docs/API.md) y [WebSockets](../redes2-capstone-backend/docs/EVENTS.md) para más detalles.

| Evento (Cliente → Servidor) | Payload | Descripción |
| :--- | :--- | :--- |
| `lobby:invite` | `{ toUserId }` | Envía una invitación. |
| `lobby:invite:accept` | `{ inviteId }` | Acepta una invitación pendiente. |
| `lobby:invite:decline` | `{ inviteId }` | Rechaza una invitación. |
| `lobby:invitations:request` | `{}` | Pide el estado actual de invitaciones (entrantes/salientes). |
| `game:move` | `{ gameId, position }` | Envía una jugada (0–8). |
| `game:leave` | `{ gameId }` | Abandona la partida (forfeit). |
| `game:rejoin` | `{ gameId }` | Se reincorpora a una partida en curso. |
| `admin:subscribe` | `{}` | (solo admin) Se suscribe al flujo `admin:metrics`. |
| `admin:unsubscribe` | `{}` | (solo admin) Cancela la suscripción. |

| Evento (Servidor → Cliente) | Payload | Descripción |
| :--- | :--- | :--- |
| `users:online` | `{ users: [{ id, username, status, isBot? }] }` | Usuarios conectados (el CPU primero con `isBot: true`). |
| `lobby:invite:received` | `{ inviteId, fromUserId, fromUsername }` | Invitación recibida. |
| `lobby:invite:sent` | `{ inviteId, toUsername }` | Confirmación de invitación enviada. |
| `lobby:invite:declined` | `{ inviteId, toUsername }` | Invitación rechazada. |
| `lobby:invite:expired` | `{ inviteId }` | Invitación caducada. |
| `lobby:invitations` | `{ incoming: [...], outgoing: [...] }` | Estado de invitaciones tras `lobby:invitations:request`. |
| `game:started` | `{ gameId, playerX, playerO }` | Partida iniciada. |
| `game:state` | `{ gameId, board, currentTurn }` | Estado del tablero. |
| `game:over` | `{ gameId, result, winner }` | Fin de partida (`X_WIN` / `O_WIN` / `DRAW` / `ABANDON`). |
| `admin:metrics` | `{ generatedAt, users, games, connections, events, errors }` | Snapshot de métricas (solo admin). |
| `error:event` | `{ code, message }` | Error de validación. |

### Códigos de Error (`errorMessages.js`)

Se mapean los `ERROR_CODES` a español para la UI:

*   `UNAUTHORIZED`: No autorizado.
*   `USER_OFFLINE`: El usuario está desconectado.
*   `USER_IN_GAME`: El usuario está ocupado en otra partida.
*   `INVITE_NOT_FOUND`: Invitación no encontrada.
*   `INVITE_EXPIRED`: La invitación ha expirado.
*   `INVITE_NOT_HEAD`: Hay otra invitación por delante en la cola.
*   `INVITE_DUPLICATE`: Ya existe una invitación hacia ese usuario.
*   `GAME_NOT_FOUND` / `NOT_A_PLAYER` / `NOT_YOUR_TURN` / `INVALID_MOVE` / `GAME_FINISHED`: errores del flujo de juego.

## Estructura de Carpetas

```text
.
├── Dockerfile             # Definición de contenedor multi-stage
├── index.html             # Entry point de Vite
├── nginx.conf             # Configuración del proxy inverso y SPA
├── package.json           # Dependencias y scripts
├── src/
│   ├── App.jsx            # Componente raíz con React Router
│   ├── components/        # UI (Button, Input, Board, Modals) + ProtectedRoute/AdminRoute
│   ├── constants/         # events.js (Contrato copiado del backend)
│   ├── context/           # AuthContext, SocketContext, LobbyContext
│   ├── hooks/             # useAuth, useSocket, useLobby, useGameSocket, useAdminMetrics
│   ├── lib/               # api.js (fetch wrapper), socket.js, errorMessages.js
│   ├── main.jsx           # ReactDOM render
│   └── pages/             # Home, Login, Register, Lobby, Game, Scoreboard, Profile, Admin
└── tests/                 # Pruebas unitarias con Vitest (TDD)
```

## Variables de Entorno y Scripts

| Variable | Descripción | Ejemplo |
| :--- | :--- | :--- |
| `VITE_API_URL` | URL base de la API REST | `http://localhost:3000/api` |
| `VITE_SOCKET_URL` | URL del servidor de WebSockets | `http://localhost:3000` |

### Scripts NPM

| Comando | Descripción |
| :--- | :--- |
| `npm run dev` | Inicia el servidor de desarrollo Vite. |
| `npm run build` | Compila el proyecto para producción en `dist/`. |
| `npm run lint` | Ejecuta el análisis de código estático con Oxlint. |
| `npm test` | Ejecuta la suite de pruebas unitarias con Vitest. |

*Nota:* Se configuró el alias `@` apuntando a `src/` en Vite para imports limpios.

## Estrategia de Testing

El proyecto utiliza **Vitest + jsdom**, aplicando estrictamente el patrón **AAA (Arrange, Act, Assert)** para pruebas guiadas por TDD. Actualmente: **12 archivos / 57 tests** pasando (`npm test`).

*   **`tests/unit/lib/api.test.js`**: inyección de JWT y manejo de fallos en llamadas REST mockeando `fetch`.
*   **`tests/unit/context/SocketContext.test.jsx`**: conexión, desconexión por `UNAUTHORIZED` y almacenamiento de usuarios mockeando el socket.
*   **`tests/unit/hooks/useLobby.test.jsx`** y **`useGameSocket.test.jsx`**: filtrado de listas, ciclo de vida de invitaciones y del socket de juego.
*   **`tests/unit/hooks/useAdminMetrics.test.jsx`**: suscripción `admin:subscribe` y consumo de `admin:metrics`.
*   **`tests/unit/pages/Admin.test.jsx`** y **`tests/unit/components/AdminRoute.test.jsx`**: render del panel y control de acceso (solo admin → `/admin`).
*   **`Scoreboard.test.jsx`**, **`OnlineUsersList.test.jsx`**, **`AuthContext*.test.jsx`**, **`errorMessages.test.js`**: ranking, presencia, auth y mapeo de errores.

> **Importante:** la cobertura se concentra en la capa de lógica (hooks y contextos) y en las páginas clave (juego, scoreboard, admin); los componentes UI puros se validan de forma indirecta.

## Cómo Levantar el Proyecto

### Modo Local (Desarrollo)

1.  Instalar dependencias: `npm ci`
2.  Levantar el servidor: `npm run dev`
3.  Acceder a `http://localhost:5173`

*Nota:* Debes tener el backend corriendo en el puerto 3000 para que funcione correctamente la autenticación y WebSocket.

### Con Docker Compose (Producción Simulada con TLS)

Este frontend está configurado para correr junto a su backend hermano utilizando la red compartida `capstone_net` y un proxy inverso (Nginx) con soporte TLS.

1.  Ubicarse en el directorio del **backend** (`../redes2-capstone-backend`).
2.  Asegurarse de tener los certificados generados (`sh infra/certs/generate-certs.sh`).
3.  Levantar los contenedores con el perfil TLS:
    ```bash
    docker-compose --profile tls up -d --build
    ```
4.  Acceder a `https://localhost` en el navegador (aceptando la advertencia de certificado autofirmado).

**Troubleshooting Básico:**

*   **Error CORS en dev:** Asegúrate de que `VITE_API_URL` apunte correctamente al puerto 3000.
*   **Token Inválido (UNAUTHORIZED):** Limpia tu localStorage o vuelve a iniciar sesión; el servidor pudo haber reiniciado perdiendo su memoria en RAM.
*   **Socket sin conectar:** Verifica que el backend no tenga errores de arranque.

## Modelo de Seguridad del Cliente

*   **Almacenamiento del JWT**: Actualmente se almacena en `localStorage`. **Es una decisión consciente para simplificar el MVP**, aunque expone la aplicación a ataques XSS. La alternativa de producción ideal sería una cookie `httpOnly`.
*   **Manejo de Secretos**: No se debe persistir ningún secreto (como claves de firma) en el repositorio frontend.
*   **Autoridad del Servidor**: El frontend **jamás** confía en su propio estado para decidir quién ganó la partida o si un movimiento es válido. Toda lógica central está acoplada al servidor y el frontend es puramente reactivo.
*   **Manejo de Revocación**: Se intercepta el evento `connect_error` (`UNAUTHORIZED`) para forzar un *logout* si el token expira o el servidor lo rechaza.
*   **Tránsito de Datos**: Se utiliza un proxy Nginx para cifrar la comunicación en tránsito vía TLS/WSS.

## Guía de Análisis con Wireshark

Dado el entorno académico de *Redes 2*, es fundamental capturar el tráfico para entender HTTP y WebSockets.

Filtros recomendados en Wireshark (capturando en interfaz `Loopback`):

*   `tcp.port == 3000` (Para backend directo).
*   `tcp.port == 443` (Para tráfico TLS al proxy).
*   `websocket` (Filtra solo paquetes WS desencriptados o HTTP directos).
*   `http` (Para observar el Upgrade request).

**Observaciones esperadas (TODO):**

1.  *Upgrade HTTP a WebSocket*: [TODO: Incluir conclusión e imagen de la captura del handshake mostrando las cabeceras `Upgrade: websocket`].
2.  *Paso de Token sin TLS*: [TODO: Mostrar captura del token en texto claro en el primer frame WS conectado al puerto 3000].
3.  *Tráfico con TLS*: [TODO: Mostrar cómo el payload WS es incomprensible (Application Data) al conectarse vía proxy Nginx en el puerto 443].

## Convenciones de Equipo

Se sigue el modelo **GitFlow**.

```mermaid
gitGraph
    commit
    branch develop
    checkout develop
    commit
    branch feature/my-feature
    checkout feature/my-feature
    commit
    commit
    checkout develop
    merge feature/my-feature
```

*Se ejemplifica la estrategia GitFlow: `develop` como rama de integración, mientras todo el desarrollo activo (features, fixes, docs) ocurre en ramas independientes que culminan en un Merge Request.*

*   **Commits**: Atómicos, en inglés, bajo convención *Conventional Commits* (ej. `feat: add logic`, `fix: handle error`, `docs: update readme`).
*   **Merge Requests**: Todo código se fusiona a `develop` mediante un MR en GitLab. La política requiere que las pipelines (CI) pasen (Lint, Test, Build) sin forzar *pushes*.
*   **Linter**: Utilizamos `oxlint` para análisis ultra-rápido en frontend. Es mucho más veloz que ESLint, permitiendo iteraciones ágiles, aunque menos configurable.

## Estado del Proyecto (Checklist)

*   [x] Configuración de React (Vite + Tailwind v4)
*   [x] Contexto de Autenticación (`AuthContext` + JWT local)
*   [x] Wrapper de la API (`lib/api.js`)
*   [x] Formularios de Login y Registro (integrados con REST)
*   [x] Configuración de WebSockets (`SocketContext` y `createSocket`)
*   [x] Flujo de Invitaciones y Lobby (hook `useLobby`)
*   [x] Interfaz del Juego (`Game.jsx`) + hook `useGameSocket` (T-09)
*   [x] Vista de Scoreboard (`/scoreboard`) (T-11B)
*   [x] Modo "jugar contra CPU" (opcional #11 / T-17)
*   [x] Panel de administración (`/admin` + `useAdminMetrics`, opcional #13 / T-18)
*   [x] Pipeline CI/CD en GitLab (lint → test → build → publish) e imagen Docker Multi-Stage (Nginx)
*   [ ] Pruebas E2E multijugador con dos navegadores (T-13)

### Despliegue

*   **Producción (VM Azure):** `https://68.211.88.170` (certificado **autofirmado** → aceptar el aviso). El frontend se sirve *same-origin* a través del proxy Nginx; las llamadas usan rutas relativas `/api/...`.

### Limitaciones Conocidas / Deuda Técnica

*   **Sin cobertura E2E**: no hay pruebas end-to-end con dos navegadores reales (T-13).
*   **JWT en `localStorage`**: decisión consciente del MVP (expuesta a XSS); la alternativa ideal sería una cookie `httpOnly` (ver "Modelo de Seguridad del Cliente").
*   **Evidencia Wireshark**: la guía y los filtros están listos, pero falta versionar las capturas (`.pcap`) y el reporte (T-14).

## Licencia y Equipo

Proyecto académico - Jala University 2026.

**Equipo:**
*   Juan Peraza
*   Valentina Saltos
*   Lucas Vargas

