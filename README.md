# FoodBridge — integration checkpoint

Development setup: copy `.env.example` to `.env`, then run `docker compose up -d --build`. Open http://localhost:5173. API health: http://localhost:3000/api/health.

New PostgreSQL volumes initialize schema, food needs and lookup seeds automatically. Existing volumes are not reinitialized: back up your database, then run `docker compose exec backend npx tsx scripts/run-sql.ts migrations/002_food_needs.sql`. Never delete an existing database volume to apply a migration.

Food Needs: active receiving organizations can publish needs to all active businesses or a specific business; businesses can pledge the entire quantity. A conditional SQL update prevents two successful pledges for one need. Organizations can cancel open needs. Expired open needs are hidden from businesses. This is not a pickup or collection confirmation system.

Admin: overview counts, paginated account list, status filtering and non-admin activation/deactivation. Existing immediate-registration policy is unchanged. Admin message monitoring remains unimplemented pending moderation/privacy requirements. Public landing page now connects to sign-in and registration; both role CTAs use the existing shared registration flow.

Verification: TypeScript parser inspected 172 source/script files with zero syntax diagnostics. This is not typechecking, a build or a runtime test. Dependencies, Docker and PostgreSQL are unavailable locally. Run `npm ci` and `npm run build` separately inside frontend and backend; run backend `npm test`. Test targeted request isolation, NGO ownership, invalid dates/quantities/IDs, concurrent pledges, role restrictions, admin filtering, and existing donation flows against a disposable database before merging.

Remaining: admin moderation, admin action audit log, integration tests, partial pledges, pickup/messaging integration, notifications, security hardening and full UX/accessibility review. Local Compose credentials are development-only. No GitHub push performed.

## Verification gate
See [VERIFICATION.md](VERIFICATION.md) for implementation scope, blockers, migration 003, isolated test commands and manual checks. Admin message review requires a donation request ID and a recorded moderation reason.
