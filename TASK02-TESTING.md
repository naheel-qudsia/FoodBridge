# FoodBridge — Task 02: responsive styling and accessibility
Based on FoodBridge_Task01.zip. No backend or package changes.

## Local acceptance checks
Run `npm install`, `npm run lint`, `npm run build`, then `npm run dev` (port 3000). Test public landing, login, registration, business, NGO and admin workspaces using the existing prototype switcher.
- At 320, 375, 768, 1024 and 1440 CSS pixels, verify content fits horizontally except intentionally scrollable data tables. Check long names, form errors and message text.
- At 200% zoom and 400% zoom (1280px initial viewport), verify reflow and usable controls.
- Keyboard: Tab to skip link, Enter to focus main content; Tab/Shift+Tab through menus and forms; Escape closes mobile navigation; section navigation moves focus to destination.
- Dialog: open from keyboard, verify initial heading focus, background inaccessible, Tab/Shift+Tab contained, Escape closes and focus returns to opener. Check long modal content in landscape.
- Screen reader: check landmarks, button names, registration account selection, validation messages, chat log and table headers.
- Enable reduced motion and forced colors; verify navigation and focus remain usable.
- Run axe or equivalent on each route, then manually review contrast and keyboard behavior. No WCAG conformance claim is made.

## Verification in authoring environment
76 TypeScript/TSX files parsed with zero syntax errors; shared CSS parsed with PostCSS. npm offline install failed because dependencies were not cached. Full type checking, production build, browser tests and assistive technology tests remain pending. Existing mock authentication and bundled prototype download are unchanged.
