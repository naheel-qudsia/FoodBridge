# Task 14 — Admin Account Management

## Scope and compatibility
- Account summary cards use the complete authorized registered-account snapshot. Pending selection filters that snapshot, so totals remain consistent. The dedicated pending endpoint remains available for other consumers.
- Existing details, filter, pagination, reactivation and deactivation features are retained. Pagination controls are limited to five page numbers. Requests are cancelled when the list is replaced/unmounted. Demo data is explicitly labeled.
- Approval via PATCH /api/admin/accounts/:id/status now accepts active only from pending (and retains deactivation delegation); reactivation must use its dedicated endpoint. Invalid transitions return 409. This is a deliberate contract tightening: confirm other clients do not use the generic endpoint to reactivate or reset accounts to pending.
- Live login now stores the authenticated user instead of resolving the ID from mock data. The login response includes profile data. Demo sign-in and admin switching are hidden/blocked in live mode. Session state remains in memory; refresh requires sign-in. JWT permanent revocation and audit history are not implemented here.

## Local checks
From the root, install dependencies, run `npm run lint`, `npm run build`, and run each `tests/*.cjs` with Node (requires TypeScript). Install backend dependencies separately and run backend tests. The supplied archive lacks a complete DB schema; use the team's verified schema/migrations and configure backend/.env without committing credentials.
Set VITE_API_URL=http://localhost:4000 and VITE_USE_MOCK=false in the frontend .env to use live data. Start both servers and sign in using a real active admin.

## Acceptance matrix (manual/live, not executed in the packaging environment)
1. Open /admin/accounts; counts match the complete database account response. Filter via each summary card, including pending. Reset filters restores all accounts.
2. Combine search, location, role, status, sorting; verify page boundaries and empty results. Try small screens and keyboard navigation; scroll table horizontally without whole-page overflow.
3. Open account details and verify details reflect backend records. Close while fetching and retry errors.
4. Approve a pending account; double click confirm; ensure only one mutation succeeds and the list refreshes. Try approving again via API: 409. Try invalid IDs/reasons: 400. Try a protected admin: 404.
5. Deactivate active or pending partner and reactivate a deactivated partner. Verify existing listing/pickup records remain unchanged, and deactivated user tokens are rejected. Confirm active/pending accounts cannot use reactivation.
6. Test missing credentials (401), business/NGO (403), revoked admin (403). Ensure no password hash or token in account payloads.
7. Disconnect backend; verify error and retry, not stale success counts. Switch live/mock modes and verify no demo admin shortcut in live mode. Check actual admin whose ID differs from mock data.

## Packaging verification
Pure-logic and simulated repository tests executed; production build attempted but missing Vite. Full app type check, live PostgreSQL, browser and HTTP integration tests not verified. No schema changes or new dependencies.
