# The Toy Pitshop

A premium e-commerce experience for die-cast model cars, RC cars, and automotive collectibles.

**Status:** Homepage foundation implemented; catalogue data is Supabase-driven. Other storefront and commerce pages remain planned.

## Technology
- React 19, Vite 7, and TypeScript.
- Supabase PostgreSQL and browser client using a publishable key.
- Framer Motion for restrained UI motion.
- Lucide React icons.
- Vercel deployment from this private GitHub repository.

## Local development
1. Install Node.js (current LTS).
2. Install dependencies with `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
5. Review and run `supabase/schema.sql` in the Supabase SQL Editor.
6. Add real categories, brands, and products through an authorized workflow.
7. Run `npm run dev`; verify with `npm run typecheck` and `npm run build`.

No sample products, brands, categories, stock levels, or reviews are seeded in the repository. Empty database results are shown as empty states rather than fabricated catalogue content.

## Homepage
- Responsive motorsport-inspired homepage with animated hero illustration.
- Product, category, and brand sections read from Supabase.
- Featured products and new arrivals are selected by database flags.
- Loading and empty states; no fabricated product data.
- Reduced-motion support and lazy-loaded catalogue images.
- Supabase public read policies are limited to active catalogue records.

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

## Important implementation boundaries
- This commit implements the homepage foundation only; links to future pages are navigation placeholders until those pages are built.
- Newsletter subscription, cart, wishlist, authentication, checkout, payment, shipping, and administration are not yet wired.
- The hero car is a lightweight vector illustration, not a retail product model or full 3D scene.
- Review the SQL and apply it to Supabase manually; the repository commit does not modify the live database.
- Never commit secrets, API keys, customer data, or payment credentials.
