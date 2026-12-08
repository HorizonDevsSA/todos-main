# 02 — Database Setup (Prisma + PostgreSQL/Neon)

## Goal

A `todos` table in PostgreSQL matching the required backend schema, accessed
through Prisma.

## Required schema

`id`, `title`, `description`, `is_completed`, `created_at`, `updated_at`
(plus a `share_slug` used for public share links).

## Steps taken

1. `npm i @prisma/client` and `npm i -D prisma`.
2. Wrote `prisma/schema.prisma`:

   ```prisma
   model Todo {
     id          String   @id @default(cuid())
     title       String   @db.VarChar(255)
     description String?
     isCompleted Boolean  @default(false) @map("is_completed")
     shareSlug   String   @unique @default(cuid()) @map("share_slug")
     createdAt   DateTime @default(now()) @map("created_at")
     updatedAt   DateTime @updatedAt @map("updated_at")

     @@map("todos")
   }
   ```

   Design decisions:
   - Prisma model fields are camelCase; `@map` stores them as the required
     snake_case columns. The API serializes back to snake_case JSON.
   - `id` and `share_slug` default to `cuid()` — collision-resistant,
     unguessable-enough for share URLs.
   - `updatedAt @updatedAt` lets Prisma maintain `updated_at` on every write.

3. Set `DATABASE_URL` in `.env` (see `.env.example`). The database is a Neon
   PostgreSQL instance; the **direct (non-pooler) host** is used so `prisma db
   push` and the app share one connection string.

4. Generated the client and created the table:

   ```bash
   npx prisma generate
   npx prisma db push
   ```

5. Added `lib/prisma.ts`, a module-scoped `PrismaClient` singleton, so Next.js
   hot reloads don't open a new connection pool per reload.

## npm scripts

| Script | What it does |
| --- | --- |
| `npm run db:push` | Sync the schema with the database |
| `npm run db:seed` | Run `prisma/seed.mjs` |
| `npm run db:studio` | Open Prisma Studio |
| `npm run db:setup` | Push + seed |

## Verification

`prisma db push` reported: `Your database is now in sync with your Prisma
schema`, and the `todos` table was created with all seven columns.
