# Website Architecture

## Selected stack
- **Frontend:** React 19, Vite 7, TypeScript.
- **Database and catalogue API:** Supabase PostgreSQL and Supabase JS browser client.
- **Motion:** Framer Motion with reduced-motion support.
- **Icons:** Lucide React.
- **Hosting/build/deployment:** Vercel.
- **Source control:** private GitHub repository.

## Deployment model
- GitHub is the source of truth.
- Vercel imports the repository and creates Preview deployments for branches and Production deployments from the configured production branch.
- Supabase is the managed PostgreSQL database and catalogue API.
- Local development, Vercel Preview, and Vercel Production use environment-specific configuration.

## Homepage data flow
The homepage reads active categories, active brands, featured active products, and active new-arrival products from Supabase. Product and brand content is not seeded or fabricated in frontend code. When the database has no published records, the UI renders empty states. The browser uses only the Supabase project URL and publishable key; row-level security controls public catalogue reads.

## Environment variables
Browser application variables:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

Vite-prefixed values are included in the browser bundle and must never contain secrets. Supabase secret/service-role keys, payment credentials, webhook secrets, and other privileged credentials must remain server-side in a future server/API layer. Do not add them as `VITE_*` variables.

## Supabase schema
The initial catalogue bootstrap SQL is in `supabase/schema.sql`. It creates categories, brands, and products, enables RLS, and permits anonymous/authenticated SELECT only for active catalogue records. It intentionally creates no public write policies and inserts no demo records. Review the SQL and apply it to the intended Supabase project before expecting catalogue content.

## Logical boundaries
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
- Payment and privileged database secrets stay server-side.
- Provider callbacks/webhooks must be verified and processed idempotently.
- Order state and payment state are separate.
- Authorization is enforced server-side, not only by hiding UI.

## 3D boundary
The homepage hero currently uses a lightweight vector illustration. Full 3D scenes and product models remain progressive enhancements: load heavy code/assets on demand, preserve static fallbacks, and test mid-range mobile devices.

## Not yet implemented
Authentication, cart persistence, wishlist, checkout, payments, shipping, newsletter subscription, admin, product/category routes, analytics, and error monitoring.
