# Tasks — a modern full-stack Todo app

A sleek, full-stack todo application with **shareable task links**, built on
**Next.js (App Router, TypeScript)**, **Prisma ORM**, **PostgreSQL (Neon)**,
and **Tailwind CSS + shadcn/ui**-style components.

Create, view, edit, toggle, and delete tasks — everything persists in Postgres
across page refreshes and server restarts, and every task has a public
read-only share link.

![stack](https://img.shields.io/badge/Next.js-16-black) ![prisma](https://img.shields.io/badge/Prisma-ORM-2D3748) ![pg](https://img.shields.io/badge/PostgreSQL-Neon-336791)

## Features

- **Task list** — fetches all todos from the backend, active first, with
  stats (X active · Y done), a progress bar, and All/Active/Done filters.
- **Create** — required *Title*, optional *Description*; the new task appears
  instantly, no page reload.
- **Inline editing** — edit title and description in place, with **Save** and
  **Cancel**.
- **Mark as done** — checkbox toggle with optimistic UI.
- **Delete** — two-click confirmation.
- **Share links** — copy `/t/<slug>` for any task; visitors get a read-only
  page (works across users/browsers).
- **Seeded content** — the steps of this project are seeded as todos.

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, TypeScript, route handlers) |
| Database | PostgreSQL on Neon |
| ORM | Prisma |
| Styling | Tailwind CSS v4 + vendored shadcn/ui components |
| Icons | lucide-react |

## Getting started

### Prerequisites

- Node.js 18.18+ (built with 22)
- A PostgreSQL database (any Postgres; the project was built on [Neon](https://neon.tech))

### Setup

```bash
# 1. install dependencies
npm install

# 2. configure the database connection
cp .env.example .env
#    then edit .env and set DATABASE_URL

# 3. create the table and seed the demo content
npm run db:setup     # = prisma db push && prisma db seed

# 4. run the app
npm run dev          # http://localhost:3000
```

Production:

```bash
npm run build
npm run start
```

### Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | yes | PostgreSQL connection string (`sslmode=require` for Neon) |
| `NEXT_PUBLIC_APP_URL` | no | Public origin for share links (defaults to request origin) |

## REST API

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/todos` | List all todos |
| `POST` | `/api/todos` | Create (`{ title, description? }`) |
| `GET` | `/api/todos/:id` | Fetch one |
| `PATCH` | `/api/todos/:id` | Partial update (`title`, `description`, `is_completed`) |
| `DELETE` | `/api/todos/:id` | Delete |
| `GET` | `/api/todos/share/:slug` | Public lookup by share slug |

Todo JSON (matches the backend schema):

```json
{
  "id": "cmx...",
  "title": "Build the REST API",
  "description": "Implement GET/POST /api/todos ...",
  "is_completed": false,
  "share_slug": "cmx...",
  "created_at": "2026-12-07T15:03:59.786Z",
  "updated_at": "2026-12-07T17:03:59.787Z"
}
```

## Project structure

```
app/            pages, layout, and API route handlers
components/     UI components (shadcn/ui-style primitives + feature components)
lib/            prisma client, serializers, shared types, helpers
prisma/         schema and seed script
docs/           step-by-step build documentation (00–08)
```

## Documentation

Every step of the build is documented in [`docs/`](docs/00-overview.md):

0. [Overview & architecture](docs/00-overview.md)
1. [Scaffolding](docs/01-scaffolding.md)
2. [Database setup — Prisma + Postgres](docs/02-database-setup.md)
3. [REST API development](docs/03-api-development.md)
4. [Frontend UI](docs/04-frontend-ui.md)
5. [Share links](docs/05-share-links.md)
6. [Seeding](docs/06-seeding.md)
7. [Testing & verification](docs/07-testing-verification.md)
8. [Deployment & submission](docs/08-deployment-and-submission.md)

## Useful commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `start` | Production build / serve |
| `npm run db:push` | Sync Prisma schema to the database |
| `npm run db:seed` | Seed the project steps |
| `npm run db:studio` | Browse data in Prisma Studio |
| `npm run lint` | ESLint |
