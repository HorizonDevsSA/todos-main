# 08 — Deployment & Submission

## Environment

The app needs one variable (see `.env.example`):

```
DATABASE_URL="postgresql://USER:PASSWORD@HOST/DBNAME?sslmode=require"
```

Optional: `NEXT_PUBLIC_APP_URL` (defaults to the request origin).

## Deploying to Vercel (recommended)

1. Push the repository to GitHub.
2. In Vercel: **New Project → Import** the repo.
3. Add the environment variable `DATABASE_URL` (Neon's **pooled** connection
   string works well for serverless).
4. Deploy. Build command `npm run build` already runs `prisma generate`.
5. After the first deploy, run `npm run db:setup` once locally (or via a CI
   step) to push the schema and seed if the database is fresh.

Any Node host works too: `npm ci && npm run build && npm run start`.

## Demo recording checklist (3–5 minutes)

1. Open the app; point out the seeded project steps, stats and filters.
2. Create a task (title only), then one with a description — no reload.
3. Edit a task inline; Save (and show Cancel discards).
4. Toggle completion — strikethrough, badge, progress bar move.
5. Delete a task (two-click confirm).
6. Copy a share link, open it in a new/incognito window — read-only view.
7. Refresh the page and restart the server — tasks persist.
8. Show the repo: README, docs/, env.example, and the API code briefly.

Upload to Google Drive, set link sharing, and email the link plus the repo
URL to **dzirima@fantracker.net**.

## Submission package

- Public Git repository containing frontend + backend + docs + env.example.
- Root `README.md` with setup instructions.
- 3–5 minute screen recording link.
