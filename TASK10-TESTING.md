# Task 10 — Account Search and Filters
Based on Task 09. No backend changes or new dependencies.

## Automated checks
From the project root after dependency installation: `node tests/account-filters.cjs`. Run the other four files in `tests/` for regression coverage.

## Manual checks (pending)
- Sign in as an active administrator and open Accounts management.
- Search by name, email, organization, phone, and combined words. Check case and accent handling.
- Combine role, status and location; change sorting; reset filters.
- Verify Pending approval fetches `/admin/accounts/pending`; switching away fetches `/admin/accounts`.
- Check pagination with more than five matches; verify range and reset after filtering.
- Check loading, no accounts, no pending accounts, no matching results, and failed requests with retry.
- Approve or deactivate an account; verify refresh and error feedback. Confirm protected admin actions remain unavailable.
- Test keyboard navigation and 320px viewport.
- Run `npm run lint` and `npm run build` after installing dependencies.

Search and sorting run client-side over the authorized API results. Live PostgreSQL and browser tests are not verified; the previously reported database authentication error must be resolved for real data testing.
