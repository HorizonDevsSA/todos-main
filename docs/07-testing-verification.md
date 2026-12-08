# 07 — Testing & Verification

Every layer was exercised against the live app (dev and production builds).
Results below are from actual runs on `http://localhost:3000`.

## Static checks

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` (strict TypeScript) | ✅ no errors |
| `npm run build` (production build) | ✅ compiles, all routes emitted |

## API — happy paths

| Request | Expected | Actual |
| --- | --- | --- |
| `GET /api/todos` | 200 + array | ✅ 200, 12 seeded todos, snake_case fields |
| `POST /api/todos` (valid body) | 201 + created | ✅ 201 with generated id/`share_slug` |
| `GET /api/todos/:id` | 200 + object | ✅ 200 |
| `PATCH /api/todos/:id` (title + is_completed) | 200 + updated, `updated_at` bumped | ✅ 200, `is_completed: true` |
| `DELETE /api/todos/:id` | 200 | ✅ `{ok: true, id}` |
| `GET /api/todos/:id` after delete | 404 | ✅ 404 |
| `GET /api/todos/share/:slug` | 200 + public fields | ✅ 200 |
| `GET /t/:slug` (HTML) | 200, task rendered | ✅ 200, title present |
| `GET /t/does-not-exist` | 404 | ✅ 404 |

## API — validation

| Request | Expected | Actual |
| --- | --- | --- |
| `POST` with no title | 400 | ✅ `{"error":"`title` is required"}` |

## Persistence

- Killed and restarted the dev server: `GET /api/todos` still returned all 12
  tasks (data lives in Postgres, not memory).
- Production server (`npm run build && npm run start`): home 200, share page
  200 with server-rendered task content.

## UI walkthrough (manual, browser)

- Create with title only / title + description — appears instantly.
- Inline edit Save persists; Cancel discards changes.
- Checkbox toggles with optimistic update and strikethrough styling.
- Delete requires a second confirming click.
- Share button copies `http://localhost:3000/t/<slug>`; opening it in another
  (logged-out/other) context shows the read-only shared task page.
- Filters (All/Active/Done) and the progress bar reflect live state.
