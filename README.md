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

### Componentes de React

```mermaid
flowchart TD
    App[App.jsx\nEntry Point]
    
    subgraph Contexts [Proveedores de Contexto]
        AuthCtx[AuthContext\n(Manejo de JWT)]
        SockCtx[SocketContext\n(Manejo de WS)]
    end
    
    subgraph Pages [Páginas]
        Login[Login.jsx]
        Register[Register.jsx]
        Lobby[Lobby.jsx\n(Usuarios e Invitaciones)]
        Game[Game.jsx\nPENDIENTE]
    end
    
    subgraph Hooks [Hooks Personalizados]
        useAuth[useAuth]
        useSocket[useSocket]
        useLobby[useLobby]
        useGame[useGameSocket\nPENDIENTE]
    end
    
    App --> AuthCtx
    AuthCtx --> SockCtx
    SockCtx --> Pages
    
    Login --> useAuth
    Lobby --> useLobby
    Lobby --> useAuth
    Lobby --> useSocket
    
    Game -.-> useGame
```

### Mapa de Rutas

```mermaid
flowchart TD
    Router((React Router))
    
    Pub[Rutas Públicas]
    Priv[Rutas Protegidas\n(ProtectedRoute)]
    
    Router --> Pub
    Router --> Priv
    
    Pub --> Login["/login"]
    Pub --> Register["/register"]
    
    Priv --> Root["/ (Redirige a /lobby)"]
    Priv --> Lobby["/lobby"]
    Priv --> Game["/game/:gameId (PENDIENTE)"]
```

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

### Juego (PENDIENTE)

```mermaid
sequenceDiagram
    participant P1 as Jugador X
    participant P2 as Jugador O
    participant BE as Backend (Authority)

    Note over P1, BE: ESTA FUNCIONALIDAD AÚN NO ESTÁ IMPLEMENTADA
    P1->>BE: game:move { gameId, position }
    BE->>BE: Valida movimiento y turno
    BE-->>P1: game:state { ... }
    BE-->>P2: game:state { ... }
```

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

<!-- END_COMMIT_2 -->
