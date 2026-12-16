# Daily Vibe

**A mindful productivity & lifestyle hub — tasks, habits, mood, journaling, and daily challenges in one calm, olive-toned workspace.**

Daily Vibe is a full-stack Next.js application built around a simple idea: productivity tools shouldn't feel like a spreadsheet. It blends task management, habit streaks, mood tracking, personal journaling, and daily micro-challenges into a single dashboard, with a points-and-achievements layer that rewards consistency instead of punishing you.

![Next.js](https://img.shields.io/badge/Next.js-14-000000?logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

---

## Features

**Daily tracking**
- **Tasks** — create, edit, complete, and delete tasks. Completing one earns points.
- **Habits** — recurring habits with daily toggling, streak counters, and a progress ring.
- **Journal** — timestamped entries with optional image attachments.
- **Mood** — log how you feel each day and see it reflected in your analytics.
- **Challenges** — a seeded library of micro-challenges, each worth its own point value.

**Progress & insight**
- **Points & achievements** — points accrue across every activity; achievements unlock automatically at defined thresholds (and pay a bonus), with live progress toward the next one.
- **Analytics** — completion rates, streak health, a weekly activity chart, and a consistency strip.
- **Calendar** — a month view of your activity.

**Accounts**
- Email + password registration with a live password-strength meter.
- JWT sessions in an `httpOnly` cookie (30 days).
- Change password from settings (verified against the current one).
- Full password-reset flow: emailed single-use link, SHA-256-hashed token in the database, 30-minute expiry.
- Working notification preferences, persisted to your profile.
- Self-serve account deletion that removes every owned record.
- Signed Cloudinary uploads for images.

**Staying consistent**
- **One-tap mood check-in** on the dashboard — the fastest possible daily action.
- **Consistency heatmap** — a 13-week grid of real per-day activity, so broken chains are visible.
- **Streak nudge** — flags the habits still open before midnight.
- **Celebrations** — completions fire a light confetti burst instead of saving silently.

---

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS + a custom olive/cream design system |
| Database | MongoDB via Mongoose |
| Auth | Custom JWT (`jsonwebtoken`) + `bcryptjs`, `httpOnly` cookie |
| Validation | Zod |
| Email | Nodemailer (SMTP) |
| Media | Cloudinary |
| Motion & charts | Framer Motion, Recharts |
| Icons | Lucide |

---

## Getting started

### Prerequisites

- Node.js 18.17+ (or 20+)
- A MongoDB database — [Atlas](https://www.mongodb.com/atlas) free tier works, or a local instance
- Optional: a Cloudinary account (image uploads) and an SMTP account (password-reset emails)

### 1. Install

```bash
git clone https://github.com/haritharinisrinivasan-glitch/Daily_vibe.git
cd Daily_vibe
npm install
```

### 2. Configure environment

```bash
cp .env.example .env.local
```

Then fill in `.env.local`. Only the first two are strictly required to boot:

| Variable | Required | Description |
|---|---|---|
| `MONGODB_URI` | ✅ | MongoDB connection string. The app throws at import if unset. |
| `JWT_SECRET` | ✅ | Signs session cookies. Use 32+ random bytes (`openssl rand -base64 32`). |
| `NEXT_PUBLIC_APP_URL` | ✅ | Base URL used to build password-reset links (`http://localhost:3000` in dev). |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | — | Cloudinary cloud name. |
| `CLOUDINARY_API_KEY` | — | Cloudinary API key (server-side signing). |
| `CLOUDINARY_API_SECRET` | — | Cloudinary API secret (server-side signing). |
| `CLOUDINARY_UPLOAD_PRESET` | — | Upload preset for image uploads. |
| `SMTP_HOST` / `SMTP_PORT` | — | SMTP server, e.g. `smtp.gmail.com` / `465`. |
| `SMTP_USER` / `SMTP_PASS` | — | SMTP credentials. Gmail needs an [app password](https://myaccount.google.com/apppasswords). |
| `MAIL_FROM` | — | Sender shown on outgoing mail. |

> `MONGODB_URI` and `JWT_SECRET` are validated at startup rather than silently falling back to insecure defaults.

### 3. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Challenges and achievements are seeded automatically the first time their `GET` endpoints find an empty collection — there is no separate migration or seed step.

---

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server on port 3000. |
| `npm run build` | Production build. |
| `npm start` | Serve the production build. |
| `npm run typecheck` | `tsc --noEmit` — the project's static check. |

> There is no lint script. ESLint is not installed or configured in this repo; `next lint` would drop into an interactive setup prompt. Typechecking and the production build are the enforced gates (see `.github/workflows/ci.yml`).

---

## Project structure

```
src/
├── app/
│   ├── (public)/          # Marketing: landing, about, privacy, terms
│   ├── (auth)/            # login, register, forgot-password, reset-password
│   ├── (dashboard)/       # The app: dashboard, tasks, habits, journal, mood,
│   │                      # challenges, achievements, analytics, calendar, profile, settings
│   ├── api/               # Route handlers, one folder per resource (+ [id] subroutes)
│   ├── layout.tsx         # Root layout & metadata
│   └── globals.css        # Tailwind layers, glass helpers, ambient orbs
├── components/
│   ├── ui/                # Button, Input, Card, Modal, Badge, Toast, Textarea
│   ├── layout/            # Navbar, Sidebar, Topbar, BottomNav, Footer
│   ├── auth/              # Auth shell, password meter, success overlay
│   ├── dashboard/         # Metric cards, charts, streak ring, quick actions
│   └── analytics/         # Animated numbers, consistency strip
├── lib/                   # auth, mongodb, mail, password, utils
├── models/                # Mongoose schemas
└── types/                 # Client-facing DTOs
```

### Architecture notes

- **Every page is a client component** that fetches `/api/*` in effects. Only `src/app/layout.tsx` and the route handlers are server code.
- **Pages are gated by `src/middleware.ts`**: dashboard URLs require a valid session cookie and redirect to `/login` otherwise (the installed PWA opens on `/login` until you sign in). **API auth is still enforced per-handler** — middleware skips `/api`, so each route calls `getSessionFromRequest(req)` itself.
- **Day buckets are UTC** `YYYY-MM-DD` strings stored as `dateString`, so streaks and daily toggles are timezone-stable.
- **Points are awarded with `$inc`** in the route handlers (task +10, habit +15, journal +20, mood +10, challenge = its own value).
- **Models use the `mongoose.models.X || mongoose.model(...)` cache** to survive dev hot-reload.

---

## Deployment

The app deploys cleanly to **Vercel** with **MongoDB Atlas**.

1. **Atlas** — create a cluster, add a database user, and allow access from your host (Vercel's IPs are dynamic, so `0.0.0.0/0` or the Atlas/Vercel integration is the usual choice). Copy the SRV connection string.
2. **Vercel** — import this repository, framework auto-detects as Next.js.
3. **Environment variables** — add every value from the table above in *Project → Settings → Environment Variables*. Set `NEXT_PUBLIC_APP_URL` to the deployed URL (e.g. `https://daily-vibe.vercel.app`) so reset links point to production.
4. **Deploy** — pushes to `main` ship to production; PRs get preview URLs.

Post-deploy smoke test: register → log in → create a task and habit → toggle a habit → complete a challenge → request a password reset and confirm the email arrives.

---

## Roadmap

- [x] Rate-limit `/api/auth/login` and `/api/auth/forgot-password`
- [x] Feed the weekly chart from real per-day history
- [x] Unlock achievements and pay their reward points
- [x] Working password change, persisted preferences, self-serve account deletion
- [ ] Move rate limiting to a shared store (in-memory counters are per-instance on Vercel)
- [ ] Enable `strict` in `tsconfig` and remove the `any` usage
- [ ] Add ESLint + a test runner (Vitest) covering auth and the points-award rules
- [ ] Weekly recap email (SMTP is already wired up)
- [ ] Cosmetics shop so points lead somewhere

---

## License

[MIT](./LICENSE) © Haritharini Srinivasan
