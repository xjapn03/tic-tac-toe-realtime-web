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

<!-- END_COMMIT_1 -->
