# Task 18 — Retrieve Food Listing Details and Status

GET /api/admin/listings/:id (active administrator, Bearer JWT, no request body). Uses the Task 17 shared GitHub schema, explicit projection, single parameterized primary-key lookup. Existing list endpoint remains unchanged. Returns existing monitoring fields plus description, condition, storageInfo, allergenInfo, pickupAddress, pickupInstructions, unitId, unitName, businessType, deadlinePassed, expiryDatePassed. Quantities remain decimal strings. Null expiry date yields expiryDatePassed=false; inspect expiryDate to distinguish unspecified from not expired. Deadline is compared using the PostgreSQL session's local timestamp; expiry date is passed only after the recorded calendar day. Configure DB session timezone consistently with the intended business timezone (Asia/Beirut if agreed). Stored listing status is authoritative as recorded; flags do not alter it or imply food safety or availability. No data mutations.

## Verification
From root, after dependencies are installed, run `node tests/admin-listing-details.cjs`. All 13 existing/new standalone test scripts passed with globally installed TypeScript in the authoring environment. Syntax scan of 173 source TS/TSX files: zero parse errors. Tests mock SQL and controller dependencies; no live database or HTTP verification. Full type checking and build not run. No new dependencies or schema changes. No GitHub push.

## Manual HTTP tests (pending)
- Active administrator + existing ID: 200, expected detail fields, stored status, no-store.
- Missing/invalid token: 401; non-admin or inactive admin: 403 (existing middleware).
- Invalid IDs (0, negative, decimal, oversized, injection text): 400 after authorization.
- Missing positive ID: 404; DB outage: generic server error, no credential leakage.
- Check every stored listing status, nullable optional fields, elapsed deadline, null expiry, expiry today and yesterday, precise decimals.
- Verify Task 17 list endpoint still works and the new GET performs no mutations.

## Integration blocker
The standalone archive's previous authentication/account/listings modules use a different schema/contract than the team's GitHub branch; reconcile them before deploying. The new SQL uses the shared team's schema as inspected in Task 17, not the legacy standalone listing schema. No frontend integration added. Existing listing delete route is unchanged and outside this task.
