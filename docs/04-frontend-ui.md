# 04 — Frontend UI

A sleek, modern interface built with Tailwind CSS v4 and vendored
shadcn/ui-style components. No page reloads: all mutations go through `fetch`
against the REST API and update React state.

## Design system (`app/globals.css`)

- Tailwind v4 CSS-first configuration: `@theme inline` maps design tokens to
  utility classes.
- shadcn/ui token set (`--background`, `--card`, `--primary`, `--muted`,
  `--destructive`, `--ring`, …) in OKLCH, light and dark.
- Base: neutral greys with a **violet primary**, `0.75rem` radius scale.
- Custom keyframes/utilities: `animate-fade-in-up` (list cards), staggered by
  30 ms per item.

## Components (`components/ui/`)

Vendored shadcn/ui (new-york) primitives with zero runtime bloat:
`Button` (cva variants), `Input`, `Textarea`, `Card`, `Badge` (incl. a
`success` variant), `Checkbox` (native input + animated check, no radix
dependency), `Skeleton`.

## Components (feature)

### `components/todo-app.tsx` — the workspace

- Fetches `GET /api/todos` on mount; owns the full list state.
- **Create:** `<CreateTodoForm>` — required Title, optional Description
  (revealed by an "Add description" affordance). `POST /api/todos`; the
  returned todo is prepended to state.
- **Toggle completion:** checkbox per item; optimistic update with rollback
  on failure (`PATCH /api/todos/:id`).
- **Edit:** inline (see `todo-item.tsx`).
- **Delete:** two-click confirm, then `DELETE /api/todos/:id`.
- **Share:** copies `${origin}/t/<share_slug>` to the clipboard with a toast.
- **Stats & filters:** "X active · Y done", a percentage badge, a gradient
  progress bar, and All / Active / Done filter tabs.
- Toast notifications for copy/share, completion, and errors; skeletons
  while loading; friendly empty states.

### `components/todo-item.tsx` — one card

- Display mode: animated checkbox, title (strikethrough + muted when
  completed), description, creation date, "Completed" badge, and hover
  actions: share, edit, delete.
- Edit mode: title `Input` + description `Textarea` with **Save** and
  **Cancel** buttons; `PATCH /api/todos/:id`; list state is replaced from the
  server response.

### State synchronization

Every mutation follows: optimistic/none → `fetch` → server response replaces
local state. Ordering (active first, then completed, newest first) is
re-applied after updates. Because the database is the source of truth, tasks
persist across refreshes and server restarts.

## Responsiveness

Single-column, max-width `2xl`, fluid paddings; action buttons are always
visible on touch (opacity ramps in on hover for pointer devices).
