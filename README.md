# HabitBloom 🌱 — Botanical Studio UI Edition
A full-stack habit tracker that turns daily actions into a growing virtual garden, with private accounts, plants, achievements, weekly challenges, charts, calendar, reflection journal and Pomodoro focus sessions.

This edition features a redesigned botanical interface, garden illustrations, responsive navigation and a coordinated dark theme. See [UI design notes](docs/UI-DESIGN.md).

## Run locally (Windows / VS Code)
**Requirements:** Node.js 20.19 or newer, npm, and PostgreSQL 16 or newer. This repository contains the source code and Prisma migrations, not a hosted deployment or a database server.

1. Extract the ZIP, open the **HabitBloom** folder in VS Code, and open its integrated terminal.
2. Install the dependencies:
   ```powershell
   npm ci
   ```
3. Install PostgreSQL locally and open SQL Shell (psql) or pgAdmin's Query Tool as an administrator. Run these statements with a password of your choice:
   ```sql
   CREATE USER habitbloom WITH PASSWORD 'replace-with-your-local-password';
   CREATE DATABASE habitbloom OWNER habitbloom;
   ```
   Alternatively, use the included Docker Compose file if Docker Desktop is installed. Set POSTGRES_PASSWORD in .env before running `docker compose up -d`.
4. Create your local environment file in the project folder:
   ```powershell
   Copy-Item .env.example .env
   ```
   On macOS/Linux: `cp .env.example .env`.
5. Open `.env` and replace the database password in DATABASE_URL with the same password you chose above (URL-encode special characters). Example structure:
   ```dotenv
   DATABASE_URL="postgresql://habitbloom:YOUR_PASSWORD@localhost:5432/habitbloom?schema=public"
   APP_URL="http://localhost:3000"
   ```
6. Generate the database client and apply the versioned migrations:
   ```powershell
   npm run db:generate
   npm run db:deploy
   ```
7. Start the development server:
   ```powershell
   npm run dev
   ```
8. Open **http://localhost:3000**, choose **Start your garden** and create your account.

## What's included
- Next.js App Router + TypeScript, Tailwind CSS, shadcn-style primitives, Lucide, Framer Motion and Recharts.
- PostgreSQL and Prisma migrations with relational, user-owned records, unique daily completion constraints and schedule history.
- Registration, bcrypt password hashing, hashed session/reset tokens, HTTP-only cookies, protected pages and database-backed auth rate limits.
- Habit CRUD with reversible archival, schedules, categories, icons, targets and completion history.
- Six plant growth stages, shared garden, unlockable themes and decoration, an atomic water ledger.
- Real activity-based XP, streaks, level progress, achievements, weekly challenges and in-app notifications.
- Calendar, date-aware analytics, charts and heatmap.
- Private journal; Pomodoro start/pause/resume/reset and database-backed deadlines/history.
- Persistent user profile, timezone, light/dark theme and focus defaults.
- Landing page, login/register/reset, 12 authenticated screens and accessible mobile navigation.

## Important configuration
| Variable | Purpose |
| --- | --- |
| DATABASE_URL | PostgreSQL Prisma connection string (required). |
| APP_URL | Canonical origin for the website and same-origin request checks. Use an HTTPS URL when deploying. |
| POSTGRES_PASSWORD | Needed only if using included Docker Compose. Match the DATABASE_URL password. |
| SMTP_HOST, SMTP_PORT | Mail provider for password reset. |
| SMTP_USER, SMTP_PASS, SMTP_FROM | SMTP authentication and sender. |

Password resets use an expiring, one-time token delivered via SMTP. Without an SMTP configuration, the request gives a generic response without sending email; registration and login still work. Do not put secrets in the source repository. In production use HTTPS, a restricted database account, secure secret management, a reliable SMTP provider, suitable reverse-proxy abuse protection, and automated backups. Keep dependencies updated.

## Reward rules
- Each unique completed habit/day earns **20 XP and 3 water drops**. A completion represents reaching its configured daily target.
- One drop waters one plant, no more than once per plant/day. Every completion adds 10 growth points; watering adds 2, capped at 4 bonus points per completion.
- Six stages require 0, 10, 25, 50, 85 and 130 growth points. Missed days do not remove growth.
- Undo removes the completion reward and, if necessary, reverses earlier watering to maintain a nonnegative balance. Repeating complete/undo cannot generate extra net water or XP.
- Levels advance every 200 XP. Streaks measure consecutive days with at least one completed habit. Weekly challenges reward saved qualifying activity automatically.
- Habit deletion is reversible archival: the habit stops being scheduled, but historical completions, plants and earned progress remain. Restore it via Edit → Active habit.
- Selected weekday schedules and flexible weekly goals are tracked separately. Historical schedules are versioned starting the day of a change.

## Commands
Run these in the HabitBloom folder:
```bash
npm run dev
npm run typecheck
npm run lint
npm run db:validate
npm test
npm run build
npm start
npm run db:studio
```
Run the integration tests on a **separate test database**, set DATABASE_URL in .env, and apply the migrations first. Tests create and remove uniquely named test users. To run a full HTTP smoke check, start the application and run in another terminal:
```bash
npm run test:smoke
```
For new schema changes in development, use `npm run db:migrate -- --name your_change`. Apply committed migrations with `npm run db:deploy`, not migrate dev, in production.

## Deployment guidance
Provision a private PostgreSQL database and a Node.js host. Set environment variables, run `npm ci`, `npm run db:generate`, `npm run db:deploy`, `npm run build`, and `npm start`. Serve behind HTTPS with APP_URL set to your exact public origin. Configure SMTP and verify reset email delivery before enabling publicly. Set up database backups, monitoring, dependency/security updates and rate controls. No paid service or API is required for local use.

## Folder structure
```text
HabitBloom/
  app/              Next.js pages, route layouts and API handlers
  components/       UI, habit editor, garden, calendar, charts, journal, timer
  lib/              Auth, data access, validation and business rules
  prisma/           PostgreSQL schema and SQL migrations
  tests/            PostgreSQL integration and HTTP smoke tests
  docs/             Foundation plan and verification notes
  .env.example      Environment variable template
```
