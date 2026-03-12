# Biometric Login Showcase

A demo web app showcasing [WebAuthn](https://webauthn.io/) biometric authentication (fingerprint, Face ID, Windows Hello) using:

- **[SimpleWebAuthn](https://simplewebauthn.dev/)** v13 (browser + server)
- **Express 4** + Node.js 20 backend
- **React 18** + Vite + Tailwind CSS frontend
- **SQLite** via `better-sqlite3` for persistence
- **npm workspaces** monorepo

---

## Quick Start

```bash
npm install
npm run dev
```

- Server: `http://localhost:3001`
- Client: `https://localhost:5173` (HTTPS required for WebAuthn)

> **Browser SSL warning:** You'll see a certificate warning because Vite uses a self-signed cert for dev HTTPS. Click "Advanced → Proceed" to continue.

---

## Usage

1. Open `https://localhost:5173`
2. Click **Register** and enter a username
3. Browser prompts for your biometric (fingerprint/Face ID/PIN)
4. After registration you're redirected to the Dashboard
5. Click **Sign Out**, then log back in with **Login with Biometric**

---

## Architecture

```
packages/
├── server/        Express API, WebAuthn verification, SQLite
└── client/        React + Vite + Tailwind, WebAuthn browser API
```

### API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/registration/options` | Generate registration challenge |
| POST | `/api/registration/verify` | Verify and save new credential |
| POST | `/api/authentication/options` | Generate authentication challenge |
| POST | `/api/authentication/verify` | Verify assertion, start session |
| GET  | `/api/user/me` | Get current user + credentials |
| POST | `/api/user/logout` | Destroy session |
| DELETE | `/api/user/credentials/:id` | Remove a passkey |

---

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3001` | Server port |
| `RP_ID` | `localhost` | WebAuthn Relying Party ID (must match origin domain) |
| `RP_NAME` | `Biometric Login Showcase` | Display name in browser prompt |
| `RP_ORIGIN` | `https://localhost:5173` | Allowed origin |
| `SESSION_SECRET` | *(auto-generated in dev)* | **Required in production** |
| `DB_PATH` | `./data/app.sqlite` | SQLite database path |

---

## Security Notes

- Challenges are single-use and cleared from the session after verification
- Session cookies: `httpOnly`, `sameSite: strict`, `secure: true` (in production)
- Rate limiting: 10 req/min per IP on auth endpoints
- All inputs validated with Zod schemas
- Credential counter updated on each authentication to prevent replay attacks
