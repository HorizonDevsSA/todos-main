# 05 — Share Links

## Requirement

Any user should be able to open a link to a task and view it, without access
to the workspace's internal identifiers.

## Design

- Every todo gets a unique, unguessable `share_slug` (cuid) generated at
  insert time — no extra "generate link" step needed.
- Share URL shape: `<app-origin>/t/<share_slug>`.
- The share page is **read-only**: visitors can view title, description,
  completion status, and dates — not edit or delete.

## Implementation

1. **Public API** — `GET /api/todos/share/:slug`
   (`app/api/todos/share/[slug]/route.ts`): looks up by `shareSlug`, returns
   the todo serialized to snake_case (id, title, description, is_completed,
   created_at, updated_at). 404 for unknown slugs.
2. **Share page** — `app/t/[slug]/page.tsx`: a server component that queries
   Prisma directly and renders a polished, standalone "Shared task" card
   (status icon, dates, completed badge). Data access is wrapped in
   `<Suspense>` so the shell prerenders instantly and the DB read streams
   (partial prerender). An `app/t/[slug]/not-found.tsx` renders a friendly
   404 for invalid/deleted links.
3. **Copy to clipboard** — the share button in `todo-item.tsx` writes
   `${window.location.origin}/t/${share_slug}` to the clipboard and shows a
   "Share link copied to clipboard" toast.

## Security notes

- Slugs are not enumerable (cuid, 25 chars, 2^128-ish space), so share links
   cannot be discovered by guessing.
- The public endpoint exposes only presentation fields; internal ids used for
  mutation are separate from the share path.

## Verification

`curl /t/<slug>` returned 200 with the task title rendered server-side;
`/t/does-not-exist` returned 404.
