# Task 13 — Retrieve Account Details

GET /api/admin/accounts/:id (active administrator, Bearer token). No request body.
Returns {success:true,data:ManagedAccount}. All account roles and statuses can be viewed; admin accounts remain protected from status mutations by existing logic. No password hashes or tokens returned. Same safe projection and DTO mapper as account list. Positive decimal IDs limited to signed PostgreSQL INTEGER range; confirm deployed schema uses INTEGER IDs. Static /accounts/pending route precedes /accounts/:id. No schema migration.

## Verification
- 20 new simulated database assertions; 103 previous assertions pass (123 total).
- 167 TypeScript/TSX implementation and test files parsed, no syntax diagnostics (not full type checking).
- HTTP integration tests authored in backend/tests/integration/admin.accounts.test.ts. Not executed here: Vitest unavailable. Frontend build also blocked (Vite unavailable). No live database/browser test.

## Local acceptance
1. Configure backend environment and resolve PostgreSQL 28P01; confirm deployed schema and account IDs. From backend run npm ci, npm run lint, npm test, npm run dev.
2. Log in as existing active administrator, use returned access token in Postman. GET http://localhost:4000/api/admin/accounts, select an actual ID, then GET http://localhost:4000/api/admin/accounts/{id}.
3. Expect 200 and one account object, correct role/status/profile, Cache-Control: no-store. Verify no credentials in response. Unknown valid ID -> 404; invalid ID -> 400; no token -> 401; business/NGO or deactivated administrator -> 403. Verify pending endpoint still returns array. Do not use production personal data in screenshots/test logs.
4. Frontend root: npm install, npm run lint, npm run build, npm run dev. Configure real API per .env.example; mock mode is not a security boundary. In admin Accounts Management select View details, check loading, successful details, error/retry, Escape/focus restoration, close during request, and responsive layout. Confirm filters and status actions continue working.

## Scope
No new dependencies, database changes, or GitHub writes. Existing generic status endpoint and session revocation behavior not changed. Details use existing profile fallbacks; no new sensitive fields. Database schema is absent from supplied ZIP; verify against team's actual schema before deployment.
