# Task 08 — Retrieve Pending Accounts

GET /api/admin/accounts/pending requires a valid JWT for an administrator whose current database account is active. It uses the same safe account mapping as GET /api/admin/accounts, with a parameterized SQL WHERE u.account_status = $1 and parameter `pending`. All pending roles are included; no password hashes or tokens are returned. Ordering is newest first, then ID descending. No pagination or schema changes. Responses have Cache-Control: no-store on successful retrieval.

## Local verification
From backend: configure .env from .env.example, provision the existing project database, npm ci, npm run lint, npm test, npm run dev. Log in with an existing active admin and use its token in Authorization: Bearer <token> for GET http://localhost:4000/api/admin/accounts/pending. Confirm only pending accounts are returned; approve one using existing workflow and confirm it disappears. Check empty array when none pending, 401 for missing/invalid token, 403 for other roles or revoked admin privileges, and generic 500 on database failure. Confirm GET /api/admin/accounts still returns all statuses.

Frontend: set VITE_API_URL=http://localhost:4000 and VITE_USE_MOCK=false in root .env, npm install, npm run dev. In admin Accounts Management choose Pending approval; inspect Network for the pending endpoint. Switch to other filters and confirm all-account endpoint works. Approve/deactivate a pending account and verify refresh and removal from pending results. Mock mode also supports pending filtering.

## Checks performed
11 dependency-light assertions against transpiled repository/service/controller with simulated database query; 39 existing listing assertions passed. 165 TypeScript/TSX source/test files parsed with zero syntax diagnostics. New HTTP integration cases added to existing Vitest suite, not executed: offline dependency installation failed (ENOTCACHED). No live SQL, HTTP integration, full typecheck or production build verified.
