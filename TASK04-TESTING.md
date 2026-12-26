# Task 04 — Browse Donations
Base: Task03 SectionHighlight. Existing protected NGO /browse route, listing and request APIs, and accessible modal retained. No new packages. Category icons represent food types, not actual food photos. Mock mode is still the default; counts reflect loaded records, not live external inventory. A request is pending approval, not a reservation. Client availability checks are not a substitute for server-side transactional validation.

## Automated checks
After npm install: `node tests/browse-donations.cjs`. Also run `npm run lint` and `npm run build`.

## Browser acceptance
- Sign in as an active receiving organization (existing prototype role switcher or login). Open /browse.
- Search by food, business, address; combine category and availability filters; reset.
- Verify urgency cutoff at three hours, sorting, pagination and empty results.
- Open a card with keyboard; inspect quantity, address, storage, allergens, expiry and deadline. Escape closes and returns focus.
- Submit a valid whole quantity; verify pending request in My requests. Try zero, excess quantity, expired and closed donations; verify rejection or unavailable controls.
- Check retry on API failure and refresh following request; check 320, 375, 768, 1024 and 1440px widths and keyboard focus.
- Verify business/admin route restrictions and original landing page highlighting remain unchanged.
- Real API integration, server authorization, and concurrent requests require integration tests with backend team.
