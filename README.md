# ☕ Cafetero

**Specialty coffee, Siguatepeque, Honduras.** A production-ready, offline-capable
Progressive Web App (PWA) for a trendy third-wave coffee shop — built with
**Next.js 16 + React 19 + Tailwind 4**, zero adware/trackers/external commercial deps.

## Two structural views
- **Client (`/client`)** — browse the menu, customize drinks, schedule pickup
  (Mon–Sat 7:30–17:00, 15-min prep buffer), receive a precise ticket
  `CF-YYYYMMDD-XXXX`, track status live, and chat with the barista.
- **Staff Dashboard (`/staff`)** — Gmail-authenticated barista board (Kanban:
  Incoming / In Prep / For Pickup / Done), one-tap status changes, proactive
  15-minute-before-pickup flashing + audio alerts, integrated messaging hub, and
  an admin menu editor (the single allow-listed Gmail is the admin).

## Stack & data
- **Local SQLite** (`better-sqlite3`) — fully self-contained persistence, no cloud
  vendor lock-in. Lightweight and fast on mobile data.
- **Real-time** via 4s polling of REST API routes (`/api/orders`, `/api/messages`,
  `/api/menu`).
- **PWA**: `manifest.json` + service worker (`/sw.js`) for offline shell.
- **Bilingual**: Spanish (default) + English toggle.

## Run
```bash
bun install
bun dev
```
Open `/client` (redirects from `/`). Staff login at `/staff` (Google OAuth, Gmail).

### Environment variables
| Var | Purpose |
|-----|---------|
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google OAuth for staff Gmail login |
| `GOOGLE_REDIRECT_URI` | OAuth callback (defaults to `/api/auth/callback`) |
| `CAFETERO_ADMIN_EMAILS` | Comma-separated allow-list of admin Gmail addresses |
| `APP_URL` | Public base URL (used for OAuth redirect + callbacks) |

Copy `.env.example` to `.env.local` and fill in.

## Android app
A functional **`Cafetero-App.apk`** is committed in `dist/` and built with
`build-apk.sh` (uses system Android build tools `aapt`/`dx`/`zipalign`/`apksigner` —
no full SDK download). It is a full-screen WebView launcher for the PWA,
installable on Android 5.0+ (API 21+). See [`android/README.md`](android/README.md)
for the Gradle/TWA alternative and CI release workflow.

## Scripts
- `bun dev` — dev server
- `bun build` — production build
- `bun lint` / `bun typecheck` — quality gates
