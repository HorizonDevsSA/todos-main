# 06 — Seeding the Database

## Requirement

The steps of the project itself are seeded as todos, so the app starts with
meaningful content.

## Implementation

`prisma/seed.mjs` (wired as the Prisma seed command in `package.json`:

```json
"prisma": { "seed": "node prisma/seed.mjs" }
```

) seeds the twelve build steps of this very application, each with a one-line
description:

1. Scaffold the Next.js application
2. Set up Prisma with PostgreSQL
3. Build the REST API
4. Build the task list UI
5. Add inline editing
6. Add completion toggling
7. Add delete with confirmation
8. Implement share links
9. Seed the database
10. Write documentation
11. Record the demo video
12. Publish the repository and submit *(seeded as completed)*

Each row receives a staggered `createdAt` (one hour apart) so the list
renders in a natural chronological order; the final "submit" step is seeded
as completed to showcase the completion visuals.

The script is idempotent: it clears the `todos` table, then inserts the
steps, so it can be re-run safely.

## Run

```bash
npm run db:seed      # or: npm run db:setup (push + seed)
```

## Result

`12 todos seeded.` — all rows visible at `/` after a refresh, and persisted
across server restarts.
