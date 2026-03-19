# ♟ Chess — Real-time Multiplayer

A real-time multiplayer chess game with private rooms, random matchmaking, shareable links, and a secret AI assistant for a special player.

## Features

- **Private rooms** — create a room, share the 6-char code or link
- **Random matchmaking** — join a queue and get matched with a stranger
- **Shareable URLs** — `yourapp.com?room=ABC123` auto-fills the join screen
- **Auto-forfeit** — if a player disconnects for 30s, they forfeit
- **Secret Stockfish panel** — if your name is "Raunak", a hidden panel appears with Stockfish-powered best move hints (it's a prank 🎭)
- **Zero API keys** — Stockfish runs via the free `stockfish.online` REST API, no account needed

---

## Project Structure

```
chess-app/
├── server/          ← Node.js + Express + Socket.io backend
│   ├── index.js
│   └── package.json
└── client/          ← React + Vite frontend
    ├── src/
    ├── package.json
    └── vite.config.js
```

---

## Local Development

### 1. Start the server

```bash
cd server
npm install
npm run dev
```

The server runs on `http://localhost:3001`. No API keys needed.

### 2. Start the client

```bash
cd client
npm install
cp .env.example .env
# VITE_SERVER_URL is already set to http://localhost:3001 by default
npm run dev
```

Open `http://localhost:5173`.

---

## Deployment

### Backend → Railway

1. Go to [railway.app](https://railway.app) and create a new project
2. Connect your GitHub repo (or deploy the `server/` folder directly)
3. Railway auto-detects Node.js and runs `npm start`
4. Copy the generated Railway URL (e.g. `https://chess-server-xyz.railway.app`)

> No environment variables needed on the server — Stockfish runs free via the browser.

### Frontend → Vercel

1. Go to [vercel.com](https://vercel.com) and import your repo
2. Set the **Root Directory** to `client`
3. Add environment variable:
   ```
   VITE_SERVER_URL = https://chess-server-xyz.railway.app
   ```
4. Deploy. Vercel will run `npm run build` and serve the `dist/` folder.

> **Tip:** After deploying, test by opening two browser tabs and playing a game. Copy the URL from one tab into the other to test the shareable link flow.

---

## How the Secret Panel Works

- When a player enters the name **"Raunak"** (case-insensitive), a faint panel appears in the bottom-right corner during their turn
- The panel is at **15% opacity** normally — nearly invisible
- Hovering over it reveals the full panel with the AI's best move suggestion (highlighted in blue → green on the board)
- The **Auto-play** button plays the best move instantly
- The panel disappears completely on the opponent's turn
- The AI call goes through the server (`/api/best-move`) so the API key is never exposed to the browser

---

## Environment Variables

| Variable | Where | Value |
|---|---|---|
| `VITE_SERVER_URL` | Client (Vercel) | Your Railway server URL |

That's it. No other env vars needed — Stockfish is completely free with no account.

---

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React 18, Vite |
| Backend | Node.js, Express |
| Real-time | Socket.io v4 |
| Chess logic | chess.js v1 |
| AI hints | Stockfish 16 (via stockfish.online free API) |
| Deployment | Vercel (frontend) + Railway (backend) |
