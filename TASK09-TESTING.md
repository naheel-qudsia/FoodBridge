# Task 09 — Palette, motion and CSS 3D
Base: Task08_NoPrototypeSwitcher. No backend or dependency changes.
- Exact supplied palette added as brand tokens; legacy tokens retained for compatibility. Semantic error/warning and food-category colors remain separate.
- HeroScene uses pointer movement to update CSS custom properties, perspective and translateZ. Touch and reduced-motion users receive a static layout. No WebGL or 3D models.
- Existing hero CTA, community cards without CTAs, partner highlighting and removed prototype switcher remain intact.
- Verify mobile widths 320, 375, 768 and desktop 1440; no overflow, buttons remain reachable; mouse tilt resets on exit; keyboard focus visible; reduced motion disables entrances and tilt; login and registration work; listing cards still work.
- Run npm install, npm run lint, npm run build, npm run dev. Build in this environment failed because Vite is missing. Browser and full type checks not verified.
- Existing tests: 50 assertions passed (pending account tests use simulated queries); syntax parsing 166 TS/TSX files, no errors; CSS top-level parser no errors. Not a complete accessibility audit.
