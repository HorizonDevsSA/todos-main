# 01 — Scaffolding

## Goal

Bootstrap a Next.js application with TypeScript, Tailwind CSS, ESLint, and the
App Router.

## Steps taken

1. Created the app with:

   ```bash
   npx create-next-app@latest . \
     --ts --tailwind --eslint --app \
     --no-src-dir --import-alias "@/*" --use-npm --no-turbopack
   ```

2. Verified the generated structure: `app/` (layout, page, globals.css),
   `public/`, `tsconfig.json`, `eslint.config.mjs`.
3. Customized `app/layout.tsx`:
   - Kept the Geist font pair (`next/font/google`) for a modern look.
   - Set metadata: title **"Tasks — Modern Todo App"** and description.
4. Replaced the default `app/globals.css` with a Tailwind v4 CSS-first config
   (see [04 — Frontend UI](04-frontend-ui.md) for the design tokens).
5. Added runtime dependencies: `@prisma/client`, `clsx`, `tailwind-merge`,
   `class-variance-authority`, `lucide-react`; dev dependencies: `prisma`.

## Result

A clean Next.js 16 + React 19 + Tailwind 4 + TypeScript base ready for the
database and API layers.

## Notes

- `npm run dev` boots the dev server on `http://localhost:3000`.
- The `@/*` import alias is used throughout (`@/lib/prisma`, `@/components/...`).
