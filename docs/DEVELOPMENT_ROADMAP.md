# Development Roadmap

Suggested sequence; dates and priorities are not committed.

## Phase 0 — Discovery
Confirm brand assets, real inventory, delivery regions, currency, policies, tax/invoice needs, stack, database provider, Vercel project setup, payment, shipping, and 3D asset licensing.

**Exit:** decisions and acceptance criteria documented.

## Phase 1 — Foundation and deployment
Create app structure, connect the private GitHub repository to Vercel, configure local/Preview/Production environments, add design tokens, shared components, routing, responsive shell, quality tooling, and deployment previews. Establish safe environment-variable handling and a migration workflow for the chosen database.

**Exit:** stable application shell, successful Vercel preview deployment, and repeatable development workflow.

## Phase 2 — Catalogue
Build home, category, search, filter, sort, and product detail pages. Model category-specific specifications and optimize media.

**Exit:** shoppers can discover and inspect products.

## Phase 3 — Customer and cart
Implement authentication, profile, addresses, wishlist, cart, and server-authoritative pricing.

**Exit:** customer state persists safely and cart totals are trusted.

## Phase 4 — Checkout and fulfilment
Integrate approved payment provider, verified payment outcomes, order creation, notifications, order history, and tracking.

**Exit:** critical purchase lifecycle tests pass.

## Phase 5 — Administration
Build protected catalogue, inventory, order, promotion, and review workflows with role checks and audit events.

**Exit:** authorized staff can operate the store safely.

## Phase 6 — 3D and motion
Add navbar vehicle animation, hero/section motion, and product models where assets justify them. Validate fallbacks, reduced motion, and mobile performance.

**Exit:** 3D enhances the experience without harming shopping.

## Phase 7 — Quality and launch
Run functional, accessibility, responsive, security, and performance tests. Verify business policies, Vercel production environment variables, database migrations/backups, payment/shipping integrations, monitoring, rollback, and production smoke tests.

**Exit:** business owner approves launch readiness.
