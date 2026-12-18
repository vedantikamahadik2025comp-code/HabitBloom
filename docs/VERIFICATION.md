# Verification — 17 December 2026
## Environment
Node.js 24.24.0, npm 11.21.3, Next.js 15.5.31, Prisma 6.19.3; a temporary real PostgreSQL 19.0 development instance provided by embedded-postgres. PostgreSQL 16 is recommended for local deployment using the provided Compose file. Chromium headless was used for UI interaction tests.

## Observed results
- Dependencies installed successfully.
- Prisma client generation: passed.
- Prisma schema validation: passed.
- Both versioned migrations applied successfully on the temporary PostgreSQL database.
- TypeScript (`npm run typecheck`): passed.
- ESLint (`npm run lint`): passed.
- Production build (`npm run build`): passed, including all 12 protected pages and public/auth routes.
- Real PostgreSQL integration suite (`npm test`): 6 groups passed, 0 failed.
  1. Registration, password hashing, login, sessions, reset tokens and revocation.
  2. Habit CRUD/archival, completion uniqueness, undo, ownership and weekday scheduling.
  3. Garden growth, water rewards, persistence, duplicate watering and reversal.
  4. XP, streaks, achievements and challenge progress computations.
  5. Journal ownership, focus session pause/resume/completion, calendar and analytics calculations.
  6. Profile/preferences and notification isolation.
- HTTP smoke test against the production server: passed. Registered two users, exercised habit/garden/journal/focus/settings mutations, confirmed all 12 protected routes return HTTP 200, confirmed other users cannot alter records, confirmed logout, re-login and persistent results, and checked same-origin request enforcement.
- Headless Chromium browser interaction test: passed. Opened the landing page, registered through the UI, created and completed a habit through the UI, watered the plant, and used mobile navigation. No page errors or tested mobile horizontal overflow. Desktop landing/dashboard and mobile dashboard screenshots inspected.

## Scope and limitations
The application is delivered as local source, not an externally hosted site. It requires PostgreSQL and environment configuration. No live SMTP service was available, so email delivery itself was not validated; reset-token creation, expiry logic, consumption and session revocation are implemented and tested. Comprehensive browser testing of every UI control, a formal penetration test, long-term load testing and a production deployment were not performed. In-app notifications do not provide scheduled push/email reminders.

Habit removal uses reversible archive rather than permanent deletion, preserving history and garden progress. Add/edit is implemented in a modal on My Habits and Dashboard. CSS botanical drawings are original; plants differ in colors and stages. The shared garden has themes, distinct floral plants, illustrated decorative trees and decorative objects but no independent tree-unlock mechanic. Focus sessions use server deadlines and update completed records when the app is consulted; they cannot notify with the application completely closed. Check requirements against your course rubric before submission.
