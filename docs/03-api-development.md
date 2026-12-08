# 03 — REST API Development

All endpoints live in Next.js route handlers under `app/api/`, use the
`NextRequest`/`NextResponse` API, and return JSON. Validation is explicit at the
boundary; Prisma errors (`P2025`) map to `404`.

## Endpoints

### `GET /api/todos`

List all todos, active items first, newest first.

- **200** → array of todo objects (snake_case):

```json
[
  {
    "id": "cmx...",
    "title": "Scaffold the Next.js application",
    "description": "Create the app with TypeScript...",
    "is_completed": false,
    "share_slug": "cmx...",
    "created_at": "2026-12-07T15:03:59.786Z",
    "updated_at": "2026-12-07T17:03:59.787Z"
  }
]
```

### `POST /api/todos`

Create a todo. Body: `{ "title": string, "description"?: string }`.

- **201** → the created todo
- **400** → missing/empty title, title > 255 chars, description > 5000 chars, or non-JSON body

```bash
curl -X POST http://localhost:3000/api/todos \
  -H 'Content-Type: application/json' \
  -d '{"title":"Buy milk","description":"2 liters"}'
```

### `GET /api/todos/:id`

Fetch one todo. **200** with the object, **404** if not found.

### `PATCH /api/todos/:id`

Partial update. Body may contain any of `title`, `description`
(string or null), `is_completed` (boolean). Only provided fields are written;
`updated_at` is refreshed by Prisma.

- **200** → the updated todo
- **400** → validation failure, or no updatable fields provided
- **404** → unknown id

```bash
curl -X PATCH http://localhost:3000/api/todos/<id> \
  -H 'Content-Type: application/json' \
  -d '{"is_completed": true}'
```

### `DELETE /api/todos/:id`

Delete a todo. **200** → `{ "ok": true, "id": "..." }`, **404** if not found.

### `GET /api/todos/share/:slug`

Public read-only lookup by share slug (used by the share page). Returns the
todo without exposing its `share_slug`/internal id beyond `id`. **404** for
unknown slugs.

## Implementation notes

- `lib/serialize.ts` converts Prisma's camelCase model into the snake_case
  wire format so the API matches the spec exactly.
- Titles/descriptions are trimmed; empty descriptions are stored as `NULL`.
- Unknown Prisma error code `P2025` (record not found) is translated to a
  404 instead of a 500.
- Unexpected errors are logged server-side and surfaced as a generic 500
  JSON error.

## Validation & verification results

Verified during [07 — Testing](07-testing-verification.md): every happy path
returned the expected status codes; bad input (missing title) returned
`400 {"error":"\`title\` is required"}`; a deleted id returned 404.
