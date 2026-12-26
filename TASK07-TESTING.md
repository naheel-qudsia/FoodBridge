# Task 07 — Retrieve all registered accounts

Existing endpoint strengthened: `GET /api/admin/accounts` (no query parameters). Requires a valid Bearer JWT for an active administrator and a current active admin record in PostgreSQL. Returns all registered roles and statuses, newest first (ID descending breaks ties). The existing frontend consumes the same `{ success: true, data: [...] }` envelope; no database migration or dependency changes. An empty database result returns `data: []`. Explicit SQL columns and service mapping omit passwords, hashes and tokens. Response and frontend request disable caching. Contact/profile information is admin-only.

## Local verification
1. Configure `backend/.env` using `backend/.env.example`, a real PostgreSQL database with the team's existing schema, and a strong unique JWT secret. The archive has no SQL schema or DB dump; obtain it from the backend team.
2. In `backend/`, run `npm ci`, `npm run lint`, `npm run build`, `npm test`, and `npm run dev`.
3. Sign in with an existing active admin account via `POST /api/auth/login` (email/password JSON); use the returned `data.accessToken` as the Bearer token. Do not put tokens in source control.
4. Request `GET http://localhost:4000/api/admin/accounts` with that token. Expect 200 and all account records; verify pending, active and deactivated accounts, no credential fields, and `Cache-Control: no-store`.
5. Missing/invalid token: 401. Business or NGO token: 403. Existing admin token after DB demotion/deactivation: 403. Deleted admin: 401. Test database failure: generic 500.
6. In root `.env`, set `VITE_API_URL=http://localhost:4000` and `VITE_USE_MOCK=false`, then install and run frontend. Check admin accounts page shows actual registered accounts, not mock data.

The new Vitest HTTP tests use mocked repositories; they do not verify PostgreSQL joins. Dependency installation was blocked by missing offline cache in the editing environment. Runtime tests and type checks are not claimed as passed. Full DB integration, production JWT configuration and broader admin route authorization remain separate concerns. The unpaginated response preserves the existing UI contract; consider server-side pagination for large datasets.
