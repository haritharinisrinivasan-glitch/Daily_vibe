# AGENTS.md

## Stack
Next.js 14 App Router + TypeScript, Tailwind CSS, MongoDB via Mongoose, custom JWT-cookie auth.
No test runner, no formatter, and no ESLint installed.

## Commands
- `npm install`
- `npm run dev` — http://localhost:3000
- `npm run build` / `npm start`
- `npm run typecheck` — `tsc --noEmit`, the only real static check
- There is deliberately **no lint script**: ESLint is not a dependency and not configured, so `next lint` would drop into its interactive setup prompt. Don't add the script back without adding `eslint` + `eslint-config-next` first.
- CI (`.github/workflows/ci.yml`) runs typecheck + build on every PR and push to `main`. Note `npm install` can fail locally with `EPERM` under OneDrive when npm tries to prune `node_modules/fsevents` or `@next/swc-*`; delete the offending folder and retry.

## Setup
- Copy `.env.example` → `.env.local` (gitignored; already present locally). `MONGODB_URI` and `JWT_SECRET` are required; Cloudinary vars only for uploads.
- `src/lib/mongodb.ts` throws at module import if `MONGODB_URI` is unset, so the app and every API route fail before handling a request.
- No migration/seed command: default challenges and achievements are inserted lazily by their `GET` handlers when the collection is empty.
- If `next dev` hangs at `Starting...` with no `Ready` line, stop it, delete `.next`, and start again — a stale dev cache blocks startup. The repo lives in OneDrive with Files On-Demand, so the first compile after a cache wipe is slow (tens of seconds); wait for `Ready` before hitting the server, or it can 500 on a missing `.next/server/middleware-manifest.json`.

## Layout
- Route groups: `src/app/(public)` marketing, `(auth)` login/register, `(dashboard)` the app. APIs live at `src/app/api/<resource>/route.ts` with `[id]` subroutes.
- Every page is a `"use client"` component that fetches `/api/*` in effects. Only `src/app/layout.tsx` and route handlers are server code — a DB-querying server component would be a new pattern with no existing example.
- `src/models/*` = Mongoose schemas; `src/types/index.ts` = client-facing DTOs (string ids/dates). Keep both in sync when changing a shape.
- Shared helpers: `src/lib/auth.ts`, `src/lib/mongodb.ts`, `src/lib/utils.ts` (`cn`). UI kit in `src/components/ui`.

## Auth
- Custom JWT in httpOnly cookie `dailyvibe_session` (30 days) — no NextAuth.
- Page protection lives in `src/middleware.ts`: every `(dashboard)` URL redirects to `/login?next=...` without a valid session, `/login` and `/register` redirect signed-in users away, and stale/forged cookies are cleared. Middleware verifies the HS256 token with Web Crypto via `src/lib/sessionEdge.ts` (Edge-safe; `src/lib/auth.ts` uses `jsonwebtoken`, which is Node-only).
- Middleware deliberately skips `/api`: each API handler must still call `getSessionFromRequest(req)` itself. `/api/analytics/dashboard` still returns guest data without a session.
- `(dashboard)/layout.tsx` also redirects to `/login` if `/api/profile` returns 401/404 (covers a JWT for a deleted user) and calls `/api/auth/logout` first so `/login` does not bounce back.
- Reuse `COOKIE_NAME`, `hashPassword`, `comparePassword`, `signToken` from `src/lib/auth.ts`; don't re-implement hashing or cookie setup.
- Password changes go through `/api/auth/change-password` (verifies the current password and clears any outstanding reset token).
- Account deletion is `DELETE /api/profile`; it wipes every owned collection and clears the session cookie. Add new user-owned models to that handler or they will be orphaned.

## Data conventions
- Models must keep the `mongoose.models.X || mongoose.model(...)` cache pattern, or dev HMR throws `OverwriteModelError`.
- Day buckets are UTC `YYYY-MM-DD` strings via `new Date().toISOString().split("T")[0]`, stored as `dateString`. Follow this; don't switch to local time.
- Points are awarded in handlers via `$inc` (task +10, habit +15, journal +20, mood +10, challenge = its `points`) and must only ever be paid **once per unit of work**:
  - tasks use the `pointsAwarded` flag on the Task doc, so re-toggling pending↔completed cannot farm points;
  - habits use the `HabitPointAward` marker collection, because the `HabitCompletion` row is deleted on un-tick;
  - mood only awards when the day's entry is first created;
  - achievements rely on the unique `{userId, achievementId}` index on `UserAchievement`: the unlock row is inserted first and points are credited only if that insert won.
  Un-completing never refunds points.
- `unlockAchievements(userId)` (`src/lib/achievements.ts`) must run after any action that can satisfy a threshold, and its result goes back to the client as `unlockedAchievements` so the UI can celebrate. Adding an achievement means adding it to `src/lib/achievementDefaults.ts` and giving it a category that `achievementProgress` computes.
- Habit streaks are **derived** from `HabitCompletion` history (`computeStreak` in the toggle route), not incremented blindly. A streak survives only if the habit was completed today or yesterday. Future dates are rejected.
- Client payloads are whitelisted field-by-field before `$set` (see `tasks/[id]`, `journal/[id]`, `habits/[id]`). Never `$set` a raw request body — it lets a client rewrite `userId`.
- Handlers report bad input with `toApiError(err, fallback)` from `src/lib/apiError.ts`. It maps Mongoose `CastError`/`ValidationError` to `400` and duplicate keys to `409`, so a typo'd enum or a malformed id never surfaces as a `500`.
- `passwordHash` is `select: false`; any query that needs it must ask with `.select("+passwordHash")` (see the login and change-password routes). Don't return raw user documents without checking this.
- `weeklyActivity` in `/api/analytics/dashboard` is real per-day history now, aggregated from `HabitCompletion` and `Task.completedAt`; `/api/analytics/heatmap` exposes the same idea over a configurable window.

## UI
- Use Tailwind tokens, not raw hex: `olive-*`, `cream-*`, `content-*` from `tailwind.config.ts`; glass helpers (`glass-panel`, `glass-panel-subtle`, `bg-ambient-orb-*`) live in `globals.css`. Merge classes with `cn()`.
- Icons are `lucide-react` (seed data stores them as `iconName` strings). Charts: `recharts`. Toasts: `useToast()` from `src/components/ui/Toast`.
- `next/image` remote hosts are whitelisted in `next.config.mjs` (Cloudinary, Unsplash) — add any new domain there first.

## Known gaps
- `tsconfig` sets `strict: false` and `any` is common; typecheck won't catch null/undefined bugs.
- Auth rate limiting (`src/lib/rateLimit.ts`) is in-memory, so on Vercel it is per-instance and resets on cold start. Use a shared store before relying on it.
- No automated tests.
