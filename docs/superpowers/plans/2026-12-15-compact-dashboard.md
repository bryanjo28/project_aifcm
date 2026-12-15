# Compact Dashboard Implementation Plan

**Goal:** Make member and admin screens compact on phones and desktop while preserving the landing page and existing checkout.
**Architecture:** Reuse a responsive dashboard sidebar with a mobile toggle, scoped dashboard styles, and existing member catalog and payment handlers.
**Tech Stack:** Next.js, React, Tailwind CSS, lucide-react.
**Design:** Approved in chat: collapsible mobile navigation, compact desktop sidebar, responsive player, collapsible modules, and direct access to buying classes.

- [x] Add reusable mobile sidebar and integrate member/admin navigation.
- [x] Separate member catalog navigation from owned courses without changing payment APIs.
- [x] Compact dashboard spacing, player, gallery, tables and modal sizing.
- [x] Run TypeScript and ESLint checks; inspect responsive screens if browser tooling is available.

Constraints: Preserve existing local changes and landing page. Keep touch controls at least 44px tall. Avoid global styles affecting public pages. Use one-column player on narrow screens and contain wide tables locally.

Validation: TypeScript passed. ESLint on changed TSX files passed with three existing image warnings. Full-project lint has pre-existing errors in `app/admin/users/useUsers.ts` and `app/payment/status/page.tsx`. Headless Chrome with intercepted API fixtures verified member navigation, catalog access, module disclosure, and no page overflow at 320, 390, 768, 1024, and 1440px; admin product shell also passed at each width. Mobile and desktop screenshots inspected. Real payment processing is outside this UI check.
