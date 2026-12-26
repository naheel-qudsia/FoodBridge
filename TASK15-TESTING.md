# Task 15 — Account status actions and confirmation descriptions

## Scope
Explicit approve, deactivate, reactivate intent; contextual descriptions, target identity, status transition, optional reason and limit, busy dismissal lock, stale local-state guard. Existing API routes and database transitions unchanged.

## Automated tests
From project root after npm install: `node tests/account-status-actions.cjs` and all previous `tests/*.cjs` files. In the authoring environment all ten scripts passed (170 reported assertions); backend tests simulate repositories. The new pure TypeScript helper passed strict standalone type checking. Production build requires Vite.

## Manual acceptance
- Pending non-admin: Approve and Deactivate; active: Deactivate; deactivated: Reactivate; admin: Protected administrator with no mutation controls.
- Confirm dialog identifies account, shows current and next status and action-specific consequences. Cancel, Escape and outside click do not mutate data; while submitting these dismissal routes are blocked. Focus returns to opener if still mounted.
- Optional reason is limited to 500 characters; whitespace-only is omitted. Status reason replaces existing value (not audit history).
- Confirm sends exactly one request for the selected action; approval uses PATCH /api/admin/accounts/:id/status, deactivation /deactivate, reactivation /reactivate. Existing server authorization and atomic transition guards remain in effect.
- Successful action refreshes directory; errors remain visible in dialog. On uncertain network outcome cancel and refresh before retrying. Test stale status conflicts with two admin sessions.
- Verify keyboard, screen reader and narrow-screen interaction in browser; run live PostgreSQL integration tests before deployment.

## Known limitations
No new schema or backend changes. Deactivation accepts active or pending accounts, as before. Existing tokens are blocked while deactivated but may become usable again after reactivation. No permanent audit trail or session revocation. Full build, browser and live database verification outstanding.
