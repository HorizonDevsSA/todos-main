# 00 — Project Overview

A full-stack Todo application with shareable task links.

## Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router, TypeScript) |
| Styling | Tailwind CSS v4 + shadcn/ui-style components (new-york) |
| Database | PostgreSQL (Neon) |
| ORM | Prisma |
| Icons | lucide-react |

## Architecture

```
Browser (React client components)
   │  fetch() — JSON over HTTP
   ▼
Next.js route handlers  (app/api/**)      ── REST API
   │  Prisma Client
   ▼
PostgreSQL (Neon) — `todos` table
```

- The home page (`/`) is a client-rendered workspace. All list state lives in
  React; every mutation calls the REST API and updates the UI without a page
  reload.
- The share page (`/t/[slug]`) is a server component that reads the database
  directly and renders a read-only view for visitors.

## Repository map

```
app/
  page.tsx                     — home (todo workspace)
  layout.tsx                   — root layout, fonts, metadata
  globals.css                  — Tailwind v4 config + design tokens
  api/todos/route.ts           — GET, POST  /api/todos
  api/todos/[id]/route.ts      — GET, PATCH, DELETE /api/todos/:id
  api/todos/share/[slug]/route.ts — GET /api/todos/share/:slug
  t/[slug]/page.tsx            — public read-only share view
components/
  todo-app.tsx                 — main workspace (state owner)
  create-todo-form.tsx         — create form (title required, description optional)
  todo-item.tsx                — card: toggle, inline edit, share, delete
  ui/*                         — vendored shadcn/ui-style primitives
lib/
  prisma.ts                    — PrismaClient singleton
  serialize.ts                 — Prisma model → snake_case API JSON
  types.ts                     — shared Todo interface
  utils.ts                     — cn() class merge helper
prisma/
  schema.prisma                — Todo model
  seed.mjs                     — seeds the project steps
docs/                          — step-by-step build documentation
```

## Documentation index

1. [01 — Scaffolding](01-scaffolding.md)
2. [02 — Database setup (Prisma + Neon)](02-database-setup.md)
3. [03 — REST API development](03-api-development.md)
4. [04 — Frontend UI](04-frontend-ui.md)
5. [05 — Share links](05-share-links.md)
6. [06 — Seeding](06-seeding.md)
7. [07 — Testing & verification](07-testing-verification.md)
8. [08 — Deployment & submission](08-deployment-and-submission.md)
