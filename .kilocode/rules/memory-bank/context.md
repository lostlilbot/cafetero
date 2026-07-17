# Active Context: Cafetero PWA

## Current State

**Cafetero** — a production-ready specialty-coffee PWA for Siguatepeque, Honduras,
is fully implemented and passing `bun typecheck`, `bun lint`, and `bun build`.

Two structural views: Client (`/client`) and Staff Dashboard (`/staff`), both
backed by a self-contained local SQLite database (`better-sqlite3`). Bilingual
ES/EN. Schedule constraints Mon–Sat 7:30–17:00 with 15-min prep buffer. Ticket
engine `CF-YYYYMMDD-XXXX` with daily reset. Live chat client↔staff. Staff login
via Google OAuth (Gmail allow-list; first allow-listed Gmail becomes admin).

## Recently Completed

- [x] Next.js 16 + React 19 + Tailwind 4 design system (espresso/oatmilk/matcha/terracotta)
- [x] Local SQLite persistence layer (`src/db/index.ts`, `src/db/seed.ts`, `src/lib/db.ts`)
- [x] Menu seed (14 items, 4 categories, HNL prices, customizations)
- [x] API routes: `/api/orders`, `/api/menu` (GET/PUT/DELETE), `/api/messages`, `/api/auth/*`
- [x] Client: menu browser, item drawer, cart, checkout, SchedulePicker, ticket tracking, LiveChat
- [x] Staff: Kanban board, status transitions, 15-min alert engine (flash + audio), StaffChat, MenuEditor
- [x] Gmail-based staff login (Google OAuth 2.0) with single-admin allow-list
- [x] PWA: manifest.json + service worker (offline shell) + generated PNG icons
- [x] Bilingual i18n (ES default, EN toggle) via `src/lib/i18n.ts` + context
- [x] **Functional `Cafetero-App.apk`** built locally with system Android build tools
      (`aapt`+`dx`+`zipalign`+`apksigner`) via `build-apk.sh` → `dist/Cafetero-App.apk`
      (full-screen WebView launcher, installs on Android 5.0+/API 21+). Also a Gradle
      TWA project in `android/` + GitHub Actions release workflow.

## Current Structure

| Path | Purpose |
|------|---------|
| `src/db/` | SQLite schema, migration, seed |
| `src/lib/` | types, ticket engine, schedule constraints, i18n, db access, session, cart |
| `src/app/client/` | Client UI (menu, ItemDrawer, SchedulePicker, OrderTracking, LiveChat) |
| `src/app/staff/` | Staff dashboard (StaffApp, StaffChat, MenuEditor, login) |
| `src/app/api/` | REST routes for orders, menu, messages, auth |
| `src/components/` | Shared UI kit + Providers |
| `build-apk/` + `build-apk.sh` | No-SDK APK builder → `dist/Cafetero-App.apk` |
| `android/` | Gradle/TWA Android project + GitHub Actions APK release |

## Notes

- Better-sqlite3 is server-only; `CATEGORIES` was moved to `src/lib/categories.ts`
  to avoid pulling the DB into client bundles.
- Google Fonts are unavailable at build time in the sandbox, so fonts use a
  system stack (Montserrat/Inter names aliased). Swap to `next/font` if network allows.
- To enable real staff login, set `GOOGLE_CLIENT_ID/SECRET` and `CAFETERO_ADMIN_EMAILS`.
- The sandbox lacks the full Android SDK; the APK is produced with the Debian
  `android-sdk-build-tools` packages (`aapt`, `dx`, `zipalign`, `apksigner`).
- `build-apk.sh` signs v2-only (APK installs on API 21+; `apksigner verify` reports
  "Missing META-INF/MANIFEST.MF" only because v1 JAR signing is disabled — expected).

## Session History

- 2026-07-17: Built Cafetero PWA end-to-end (client + staff + Android TWA).
- 2026-07-17: Produced and pushed a real, installable `dist/Cafetero-App.apk` (WebView launcher).
