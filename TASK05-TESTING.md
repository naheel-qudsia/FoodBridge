# Task 05 — Listing cards and details

Shared ListingVisual and ListingDetails components are used by NGO Browse Donations and business My Listings. The existing API, request form, owner edit/close handlers and routes are unchanged. Category illustrations are icons rather than food photos because the existing listing model has no image field.

## Automated checks
After npm install, run `node tests/listing-presentation.cjs` and `node tests/browse-donations.cjs` (11 and 13 assertions respectively passed in the implementation environment). Source parsing: 82 TS/TSX files, zero syntax errors, eight CSS files parsed. Production build blocked by missing Vite in implementation environment.

## Local acceptance
- Run npm install, npm run lint, npm run build, npm run dev.
- As an active NGO, visit /browse. Open a card; verify category, donor, complete description, quantity ledger, address, instructions, deadline, expiry, condition, storage and allergens against listing data.
- Verify expired, closed and fully reserved listings cannot be requested; verify urgent badges update as deadline approaches. Submit valid quantity for an available listing; check pending request in My Requests. Reject quantities outside availability.
- As a business, visit /listings. Open details, close dialog, edit a listing and test close confirmation; ensure no request form appears in owner details.
- Test 320px, 375px, 768px and desktop widths. Check long descriptions, addresses and units. Use keyboard to open/close details, Escape, and verify focus returns to opening control.
- Confirm real backend authorization and transactional request validation separately; default mock API is unchanged.
