# EscapeSquid – Singapore Dash

Multiplayer fitness 3D racing game for the Singapore 2027 grand opening.

## Quick Start

```bash
npm install
npm run dev
```

This starts both the game client (port 5173) and multiplayer server (port 3001).

## Controls

| Input | Keyboard | Camera | Touch |
|-------|----------|--------|-------|
| Move Left | A / Left Arrow | Lean Left | Swipe Left |
| Move Right | D / Right Arrow | Lean Right | Swipe Right |
| Jump | Space / Up Arrow | Jump | Swipe Up |
| Slide | S / Down Arrow | Squat | Swipe Down |
| Mute | M | — | — |
| Fullscreen | F | — | — |

## Architecture

- `apps/client/` — React + Three.js game client (Vite)
- `apps/server/` — Node.js + Socket.IO multiplayer server
- `packages/shared/` — Shared types, config, and game constants

## Production Build

```bash
npm run build
npm run start
```

## Deployment

- **Client**: Deploy `apps/client/dist` to Vercel or any static host
- **Server**: Deploy `apps/server` to Railway or any Node.js host
- Configure CORS and WebSocket URLs for production
