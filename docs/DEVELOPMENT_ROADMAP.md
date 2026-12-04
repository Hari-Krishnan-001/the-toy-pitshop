# Development Roadmap

## Completed foundation
- [x] Initialize React, Vite, and TypeScript.
- [x] Add Supabase browser client configuration using publishable key only.
- [x] Implement responsive homepage shell and data-driven catalogue sections.
- [x] Add initial catalogue SQL with RLS-enabled public read policies.
- [x] Add loading and empty states without mock catalogue records.
- [ ] Apply and verify the catalogue SQL in the intended Supabase project.
- [ ] Configure Vercel environment variables and verify a Preview deployment.

## Next — Catalogue
Build category listings, search, filters, sorting, and product detail pages. Confirm category-specific product attributes against actual inventory.

## Customer and cart
Implement authentication, profile, addresses, wishlist, cart, and server-authoritative pricing.

## Checkout and fulfilment
Confirm merchant policies, payment provider, shipping provider, tax/invoice requirements, and delivery regions before implementing checkout. Verify payment outcomes server-side and process provider events idempotently.

## Administration
Build protected product, category, brand, inventory, order, promotion, and review workflows with explicit staff roles and audit events.

## 3D and motion
Replace/augment the vector hero art with licensed or original 3D assets when supplied. Add the navbar vehicle animation and progressive product viewers with reduced-motion and low-performance fallbacks.

## Quality and launch
Run typecheck, build, functional, accessibility, responsive, security, and performance tests. Verify database policies, backups, Vercel configuration, payment/shipping integrations, monitoring, rollback, and production smoke tests.
