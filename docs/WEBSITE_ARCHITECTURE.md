# Website Architecture

## Status
This is a logical proposal, not a selected technology architecture. No framework, runtime, hosting provider, database, or third-party service has been chosen.

## Suggested boundaries
- Presentation: pages, layouts, reusable components, responsive behavior, accessibility.
- Catalogue: products, categories, brands, specifications, search, filters, availability.
- Customer: authentication, profile, addresses, wishlist.
- Commerce: cart, pricing, discounts, shipping quotes, checkout, order creation.
- Payment integration: payment sessions, provider callbacks/webhooks, verification, refunds, reconciliation.
- Fulfilment: packing, shipment, tracking, cancellation, returns.
- Administration: protected catalogue, stock, order, promotion, and support operations.
- Infrastructure: persistence, logs, monitoring, secrets, backups, deployment.

## Trust boundaries
- Browser state is not authoritative for prices, discounts, stock, shipping, or payment status.
- Server recalculates totals using trusted data.
- Payment secrets stay server-side.
- Provider callbacks/webhooks must be verified and processed idempotently.
- Order state and payment state are separate.
- Authorization is enforced server-side, not only by hiding UI.

## 3D boundary
3D is progressive enhancement. The core store must remain usable if WebGL is unavailable, a model fails, or the device is underpowered. Load heavy rendering code and assets only when needed.

## Environments
Plan local development, preview/staging, and production with isolated configuration and secrets. Deployment and rollback procedures will be documented after hosting is selected.

## Decisions needed
Frontend framework/language, backend/API, database/auth, media storage, payment/shipping providers, hosting/domain/CI, analytics, and error monitoring.
