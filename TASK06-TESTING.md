# Task 06 — Search, filters and UI states

Shared filters apply to NGO Browse Donations and business My Listings. Search is case-insensitive and requires all whitespace-separated tokens to match across searchable fields. Pickup area is textual, not geographic radius. NGO defaults to requestable listings; business defaults to all statuses, newest first. Status derives from existing listing presentation rules. Filters are local to each page and are not persisted across navigation.

## Automated tests
After installing dependencies, run `node tests/listing-filters.cjs`, `node tests/browse-donations.cjs`, and `node tests/listing-presentation.cjs`.

## Manual acceptance
- Verify default states for both roles, mixed-case/multiword search, combined category/pickup/status filters and each sort order.
- Remove chips individually, reset all, and confirm browse pagination returns to page one.
- Refresh and confirm filters remain unchanged; simulate a failed API request and retry.
- Confirm skeletons appear during loading; no empty state appears on error. Test no published listings, no available donations, and no matching results separately.
- Submit an NGO request and create/edit/close a business listing; verify success messages can be dismissed, listing data refreshes, and the original modals still function.
- Check 320px, 768px and desktop layouts, keyboard focus, accessible names, and live result announcements.
- Run npm run lint and npm run build; verify actual backend separately.

No new dependencies or backend changes. Full browser and production testing not completed in the build environment.
