# Task 16 — Enforce account status during login and authentication

## Behavior
- Only active users receive an access token. Invalid credentials return 401 regardless of account status; valid credentials for pending or inactive accounts return 403 with `details.code` (`ACCOUNT_PENDING` or `ACCOUNT_INACTIVE`). Status reasons are not disclosed in denial responses.
- Existing protected-route middleware consults the current database account for each request, rejects inactive accounts or changed roles, and fails closed on database errors. Public endpoints (registration, login, health, category/unit catalogs) retain their public contracts.
- The browser discards its current token and session after a protected-request 401 or status/permission-specific 403, but not on an ordinary authorization denial or a response from an old token. Login shows the corresponding message.
- Registration produces a separate pending receipt, not an authenticated session. Mock login also refuses inactive accounts; mock credentials are not real authentication.
- No token refresh endpoint exists in the supplied archive. No new refresh behavior, permanent revocation, migrations or dependencies were introduced.

## Tests
From the project root after dependency installation: `node tests/account-status-auth.cjs`. Run all existing `.cjs` scripts for regression testing. From `backend/`, run `npm test` for the HTTP integration suite, including `auth.account-status.test.ts` (mock repositories, actual HTTP/JWT/password verification when dependencies are installed).

Manual live PostgreSQL acceptance:
1. Register a partner. Check the database status is pending; registration returns no access token.
2. POST `/api/auth/login` with the correct password: 403 ACCOUNT_PENDING; wrong password: 401.
3. Approve the partner using an active administrator. Log in again: 200 with JWT. GET `/api/users/me` with that JWT: 200.
4. Deactivate the partner. Repeat login: 403 ACCOUNT_INACTIVE. Repeat GET `/api/users/me` using the old token: 403. In the browser, trigger a protected API request and verify the login page displays the invalidation notice.
5. Reactivate the partner, then sign in again: 200. Verify normal business/NGO role routing and ordinary 403 permission denials do not log out active users.
6. Delete or change the role of a test account and verify old credentials cannot access protected data. Simulate database failure and verify protected requests fail without disclosing SQL details.

## Limitations
The existing JWT design has no durable token revocation or version check: an unexpired active token that was not discarded can become usable again after reactivation. Requests already authorized before a concurrent status change may complete. The UI observes revocation on the next relevant API request, not via a real-time push channel. Permanent revocation and audit history should be separate schema-backed work. Production configuration must use a strong JWT secret and secure transport. The existing database credentials/schema must be configured locally. Frontend and backend builds, browser tests and real database tests were not verified in this environment.
