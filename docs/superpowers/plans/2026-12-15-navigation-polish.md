# Dashboard navigation polish

User-requested refinement: remove Member Area wording, fix excess mobile header height, add desktop collapse, and improve visual hierarchy and motion while retaining the landing page.

1. Reproduce the mobile header sizing and missing desktop control in Chrome.
2. Replace stacked mobile navigation with an accessible native modal drawer. Keep a separate desktop sidebar that collapses to labeled icon controls.
3. Set explicit dashboard grid rows so the mobile header cannot consume spare screen height. Animate desktop column width; support reduced motion.
4. Unify navigation icons and account presentation. Add a branded header, contextual page intro, and polished empty/catalog cards using existing product data.
5. Validate phone/tablet/desktop layouts, drawer dismissal/focus, desktop collapse, keyboard access, reduced motion, TypeScript and lint. Preserve existing edits and checkout handlers.

Implemented: shared branded navigation and account footer, mobile-only native dialog with scroll-snap dismissal, desktop icon rail, explicit grid rows, contextual page header and catalog/empty-state polish. Landing and checkout API logic are unchanged.

Validation: reproduced original 247.875px mobile header and zero desktop collapse controls. New header is 72px. Chrome checks with mock APIs pass at 320, 390, 768, 1024 and 1440px, covering no horizontal page overflow, unchanged content position under drawer, navigation, Escape with focus return, backdrop dismissal, desktop content expansion and reduced motion. Additional modal keyboard and swipe/snap checks and admin navigation at 320/1440px passed. Native browser Tab cycling can visit browser chrome (document activeElement becomes body), while underlying page controls remain inaccessible. TypeScript passes; changed-file lint has no errors, with two next/image recommendations. Screenshots inspected for mobile drawer, catalog, desktop expanded/collapsed and empty state.
