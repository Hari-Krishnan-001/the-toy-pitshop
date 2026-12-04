# The Toy Pitshop

A premium e-commerce experience for die-cast model cars, RC cars, and automotive collectibles.

**Status:** Homepage foundation implemented; catalogue data is Supabase-driven. Other storefront and commerce pages remain planned.

## Technology
- React 19, Vite 7, and TypeScript.
- Supabase PostgreSQL and browser client using a publishable key.
- Lucide React icons.
- Vercel deployment from this private GitHub repository.

## Local development
1. Install Node.js (current LTS).
2. Install dependencies with `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
5. Run `supabase/schema.sql` in the SQL Editor of a dedicated Toy Pitshop Supabase project.
6. Run `supabase/seed.sql` to insert clearly labelled demo catalogue records (4 categories, 6 brands, 8 sample products).
7. Set the Vercel environment variables and redeploy.
8. Run `npm run dev`; verify with `npm run typecheck` and `npm run build`.

The demo seed file contains sample product/catalogue records for preview only. Replace demo prices, stock and imagery with verified store data before accepting orders.

## Homepage
- Responsive motorsport-inspired homepage with animated hero illustration.
- Product, category, and brand sections read from Supabase.
- Featured products and new arrivals are selected by database flags.
- Loading and empty states; no fabricated product data.
- Reduced-motion support, responsive product cards, filter chips and hero slide controls.
- Wishlist toggle and browser-local quick-add cart foundation.
- Newsletter sign-up writes to `newsletter_subscribers` when Supabase is configured.
- Raw database errors are logged to the console; visitors see friendly fallback copy.
- Supabase public read policies are limited to active catalogue records; newsletter access is insert-only.

## Environment variables
Set these in Vercel for the required environments:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

Only the Supabase publishable key belongs in this browser application. Never add a Supabase secret/service-role key to a `VITE_` variable or commit it to Git.

## Project documentation
- [Project overview](docs/PROJECT_OVERVIEW.md)
- [Requirements](docs/REQUIREMENTS.md)
- [UI/UX guidelines](docs/UI_UX_GUIDELINES.md)
- [Feature inventory](docs/FEATURES.md)
- [Website architecture](docs/WEBSITE_ARCHITECTURE.md)
- [Conceptual database design](docs/DATABASE_DESIGN.md)
- [Payment workflow](docs/PAYMENT_WORKFLOW.md)
- [3D and animation guidelines](docs/3D_ANIMATION_GUIDELINES.md)
- [Security requirements](docs/SECURITY.md)
- [Development roadmap](docs/DEVELOPMENT_ROADMAP.md)
- [Supabase catalogue bootstrap SQL](supabase/schema.sql)
- [Demo catalogue seed SQL](supabase/seed.sql)

## Important implementation boundaries
- This commit implements the homepage foundation only; links to future pages are navigation placeholders until those pages are built.
- Cart and wishlist are local browser foundations only; persistent customer accounts, checkout, payment, shipping, and administration are not yet wired.
- The hero car is a lightweight vector illustration, not a retail product model or full 3D scene.
- The SQL files are committed but have not been applied to a live database. No dedicated Toy Pitshop Supabase project is currently connected; do not reuse the CODE-ZERO or SYNAPSE projects.
- Never commit secrets, API keys, customer data, or payment credentials.
