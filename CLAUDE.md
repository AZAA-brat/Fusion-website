# fusion: frontend for the Task Tracker API

Frontend for a Django REST Framework task tracker API. Stack: Next.js (app router), React, TypeScript, Tailwind, recharts.

## Source of truth

- The OpenAPI schema is saved in this repo. Read it before writing any API code. Use only the endpoints and fields it describes.
- If this file and the schema disagree, stop and ask. Do not guess.
- The backend is not part of this repo. Do not suggest backend changes as a workaround. Report a problem instead.

## Base rules

- The API address comes from `NEXT_PUBLIC_API_URL` (no trailing slash). Never hardcode it. Keep `.env.example` current.
- Real data only. Every screen works with the live API, never invented examples.
- Every URL ends with a slash, for example `/api/tasks/`. Without it, POST requests fail.
- Send and expect JSON. Send `Content-Type: application/json`.
- Anything that uses `localStorage` is a client component. Wrap storage reads and writes in try/catch.
- The free Render server sleeps and the first request can take about a minute. Show a loading state, and do not treat a slow first response as an error.

## Authentication

- Login returns `{"token": "..."}`.
- Send it on every request except register and login: `Authorization: Token <key>`. The word `Token` and the space are required.
- Do NOT send the header on register and login. A stale or deleted token makes those two return 401 even though they are public.
- Missing, invalid or logged-out token gives 401 `{"detail": "..."}`. On any 401: clear the saved token and redirect to `/login`.
- A 204 response has no body. Do not parse JSON on 204.

## Endpoints (16)

Account:
- `POST /api/auth/register/` body `username`, `email`, `password`. Returns 201 with `username` and `email`. Does not return a token, so log in afterwards.
- `POST /api/auth/login/` body `username`, `password`. Returns 200 with `token`. Wrong data gives 400.
- `POST /api/auth/logout/` no body. Returns 204. Deletes the token on the server. Clear it locally too.
- `GET /api/auth/me/` returns `id`, `username`, `email`.

Categories:
- `GET /api/categories/`, `POST /api/categories/`
- `GET`, `PATCH`, `DELETE /api/categories/{id}/`
- Fields: `id`, `name` (max 50, unique per user), `created_at`.
- Deleting a category keeps its tasks. Their `category` becomes `null`.

Tasks:
- `GET /api/tasks/`, `POST /api/tasks/`
- `GET`, `PATCH`, `DELETE /api/tasks/{id}/`
- There is no PUT (it returns 405). Always edit with PATCH and send only the changed fields.
- Fields: `id`, `title`, `description`, `category`, `status`, `priority`, `deadline`, `is_overdue`, `created_at`, `updated_at`, `completed_at`.

Stats:
- `GET /api/stats/summary/` returns `total`, `todo`, `in_progress`, `done`, `overdue`, `completion_rate` (a number with one decimal, 0 when there are no tasks).
- `GET /api/stats/daily/?days=N` returns `days`, `total_completed`, `results`.
  - `days` must be 1 to 30, default 7. Anything else gives 400.
  - `results` is `[{"date": "YYYY-MM-DD", "completed": n}]`, oldest first, last item is today, days with zero are included.
  - Use this array directly for the recharts chart (`date` on the X axis, `completed` as the value).
- Stats responses are not paginated.

## Task fields and rules

- `title`: required, max 200. Empty gives 400.
- `description`: optional text.
- `status`: `todo` (default), `in_progress`, `done`. Send these exact lowercase values.
- `priority`: number 1 (low), 2 (medium, default), 3 (high). Show labels, send numbers.
- `deadline`: optional, date only `YYYY-MM-DD`, or `null`. A date in the past gives 400, but only when `deadline` is in that request. So marking an overdue task done with `{"status": "done"}` works.
- `category`: category id or `null`. Another user's category gives 400.
- Never send `user`, `created_at`, `updated_at`, `completed_at` or `is_overdue`. They are set or computed by the server and ignored.
- Mark done: `PATCH {"status": "done"}`. The server fills `completed_at`. Moving back to another status clears it.
- Use `is_overdue` from the response. Do not compute overdue on the client.
- `created_at` and similar are ISO datetimes with an offset (`+05:00`). `deadline` is a plain date: do not run it through timezone conversion, or it can shift by a day.

## Lists, pagination, filters

- List endpoints (tasks AND categories) return `{"count", "next", "previous", "results"}` with 10 items per page. `next` and `previous` are full URLs or `null`.
- Use the `page` query parameter. A task list needs page controls.
- A category dropdown needs all categories, so it must follow `next` until it is `null`, not just read page 1.
- Task list query parameters, all combinable:
  - `status=todo|in_progress|done`
  - `priority=1|2|3`
  - `category=<id>`
  - `overdue=true` (only overdue tasks)
  - `search=<text>` (matches title and description)
  - `ordering=deadline|priority|created_at`, with a leading `-` for reverse, e.g. `-priority`
  - `page=<n>`
- Changing any filter resets the page to 1.

## Errors

- 400: a JSON object. Keys are field names, values are arrays of messages, e.g. `{"name": ["Category already exists"]}`. General errors are under `non_field_errors`. Stats errors use `{"detail": "..."}`.
- Show 400 messages as readable text next to the field or under the form. Never show raw JSON or a bare "Request failed".
- 401: see Authentication.
- 404: the object does not exist or belongs to another user. Show "not found", go back to the list.
- 405: a frontend bug (wrong method). Do not show it to users as a normal error.
- Network failure or timeout: show a retry message.

## Frontend requirements from the assignment

- Register, login, logout. Task list with create, edit, mark done, delete. Filters and search. Progress page with the summary numbers and a daily chart. Deployment.
- Pages must be usable on a phone.
- Allowed API origin: only this frontend. Do not add workarounds for CORS in the frontend.