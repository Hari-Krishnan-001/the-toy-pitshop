# Website Architecture

## Status
Vercel is the chosen hosting and deployment platform. The database provider, framework, runtime, and other third-party services have not yet been selected.

## Deployment model
- **Source control:** private GitHub repository.
- **Hosting/build/deployment:** Vercel, connected to the GitHub repository.
- **Database:** external managed database service; provider TBD.
- **Configuration:** database connection URLs and service credentials supplied through Vercel Environment Variables.
- **Environments:** local development, Vercel Preview deployments, and Vercel Production deployment. Keep configuration and credentials appropriately separated.

A deployment should not be considered production-ready until database connectivity, migrations, environment variables, access policies, and rollback procedures are verified.

## Suggested logical boundaries
- Presentation: pages, layouts, reusable components, responsive behavior, accessibility.
- Catalogue: products, categories, brands, specifications, search, filters, availability.
- Customer: authentication, profile, addresses, wishlist.
- Commerce: cart, pricing, discounts, shipping quotes, checkout, order creation.
- Payment integration: payment sessions, provider callbacks/webhooks, verification, refunds, reconciliation.
- Fulfilment: packing, shipment, tracking, cancellation, returns.
- Administration: protected catalogue, stock, order, promotion, and support operations.
- Infrastructure: persistence, logs, monitoring, secrets, backups, deployment.

## Environment variables
The final variable names depend on the selected database, authentication, payment, and shipping providers. Expected categories may include:
- Database connection URL(s).
- Public client configuration values, only when explicitly designed to be browser-visible.
- Server-only database credentials and service keys.
- Authentication provider configuration.
- Payment gateway server credentials and webhook verification secrets.
- Shipping provider credentials.
- Application base URL and environment-specific callback URLs.

Use Vercel Project Settings > Environment Variables to configure values for Development, Preview, and Production as appropriate. Keep privileged values server-only; never expose secrets through client-prefixed variables or browser bundles. Local secrets belong in an ignored local environment file and must never be committed. A checked-in example file may contain names and safe placeholders only.

## Suggested boundaries and trust rules
- Browser state is not authoritative for prices, discounts, stock, shipping, or payment status.
- Server recalculates totals using trusted data.
- Payment and privileged database secrets stay server-side.
- Provider callbacks/webhooks must be verified and processed idempotently.
- Order state and payment state are separate.
- Authorization is enforced server-side, not only by hiding UI.

## 3D boundary
3D is progressive enhancement. The core store must remain usable if WebGL is unavailable, a model fails, or the device is underpowered. Load heavy rendering code and assets only when needed.

## Decisions needed
Frontend framework/language, backend/API, database/auth provider, media storage, payment/shipping providers, domain, analytics, and error monitoring.
