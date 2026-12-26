# FoodBridge — cumulative project export (Tasks 01–21)

This export preserves the latest cumulative standalone project source, rather than merging the historical ZIP files and overwriting newer changes. Open the FoodBridge folder in VS Code.

Included: React/TypeScript frontend (src/), Express/TypeScript backend (backend/), public assets, package manifests, example environment files, automated regression scripts (tests/), and task testing notes.

Task index: 01 navigation and registration/login CTAs; 02 responsive styling and accessibility; 03 landing page and logo; 04 browse donations; 05 listing cards and details; 06 search/filter/UI states; 07 registered accounts; 08 pending accounts; 09 brand and motion; 10 account search/filters; 11 reactivation; 12 deactivation; 13 account details; 14 account management; 15 status actions and confirmations; 16 account-status authentication; 17 listing monitoring API; 18 listing details/status; 19 monitoring page; 20 listing/business information; 21 admin dashboard.

## Local development

From the FoodBridge folder, run `npm install` then `npm run dev` (frontend, port 3000). In a second terminal, enter `backend`, install dependencies, configure a local `.env` using `backend/.env.example`, and run `npm run dev` (API). For live API mode, configure the root `.env` using `.env.example` and the documented settings in TASK19-21-TESTING.md. No credentials are included intentionally.

## Known limitations

This is the cumulative standalone source snapshot, not a reconciled checkout of the team's GitHub branch. Database schema and authentication differences remain unresolved. The archive does not contain a complete PostgreSQL SQL schema/migration set; the team's schema must be reconciled before live use. Full production builds, type checking, live PostgreSQL/HTTP/browser testing and GitHub integration remain unverified. See TASK19-21-TESTING.md. Earlier functionality may have been superseded by later tasks. No GitHub changes were made by this export.
