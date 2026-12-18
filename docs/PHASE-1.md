# Phase 1: Project foundation
## Workspace inspection
No existing Next.js project was found. Node.js v24.24.0, npm v11.21.3, pnpm and Git are available. PostgreSQL executables and Docker were not found.
## Architecture
- `app/`: Next.js App Router, public/authenticated routes and server-side endpoints.
- `components/`: UI primitives, navigation, garden visuals and feature components.
- `lib/`: Prisma client, sessions, validation, date calculations and business rules.
- `prisma/`: relational schema and versioned migration SQL.
- `tests/`: automated behavior and integration tests.
- `public/`: locally served assets.
- `docs/`: setup and implementation notes.
## Phase plan
1. Create project configuration and install pinned-compatible dependencies.
2. Configure TypeScript, Tailwind CSS, shadcn-style UI primitives and design tokens.
3. Create the PostgreSQL Prisma schema and initial migration.
4. Build the landing page and responsive application shell.
5. Run schema validation, type checking, linting and build checks; validate against a real database before moving to authentication.
## PostgreSQL
Use PostgreSQL locally (or a dedicated hosted database), a separate database and a restricted user. Copy .env.example to .env and enter your own connection URL. Do not commit .env.
## First terminal command on a fresh project
From the extracted HabitBloom directory:
```bash
npm install
```
Then copy the environment example, configure PostgreSQL and run Prisma migrations.
