# The Toy Pitshop

A premium e-commerce experience for die-cast model cars, RC cars, and automotive collectibles.

**Status:** Planning and documentation only. Application code has not started.

## Vision
Build a cinematic, 3D-enhanced online store that feels like an automotive showroom while remaining fast, accessible, responsive, and easy to shop.

## Planned storefront
- Home page with category promotions, featured products, brands, new arrivals, reviews, and newsletter.
- Die-Cast catalogue with scale, brand, price, vehicle type, material, availability, and rating filters where data supports them.
- RC Cars catalogue with type, scale, power, battery, speed, age group, brand, price, and RTR/kit filters where data supports them.
- Product detail pages with gallery, specifications, stock, reviews, and purchase actions.
- Search, wishlist, cart, checkout, order confirmation, customer accounts, order history, and tracking.
- Protected administration for products, inventory, orders, and customers (scope to be confirmed).

## Experience direction
- Black/charcoal surfaces, racing-red accents, restrained metallic highlights.
- Automotive display typography and strong product imagery.
- Animated vehicle motif in the navbar and purposeful motion throughout the site.
- Optional interactive product 3D viewers where suitable assets exist.
- 3D must never compromise shopping, accessibility, or mobile performance.

## Deployment direction
- **Hosting and deployment:** Vercel.
- **Source control:** this private GitHub repository, connected to the Vercel project.
- **Database:** external database service, provider to be selected.
- **Configuration:** database URLs and API credentials will be stored as Vercel Environment Variables, not committed to Git.
- Separate Development, Preview, and Production configuration will be used where appropriate.

## Documentation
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
- [Changelog](docs/CHANGELOG.md)

## Decisions still open
Vercel is the chosen deployment platform. The database provider, frontend framework, language, authentication provider, payment gateway, shipping provider, domain, and 3D library are not yet selected. Payment methods and policies will be confirmed with the project owner, not inferred from visual references.

## Working principles
1. Confirm requirements before implementation.
2. Preserve existing working functionality.
3. Keep business rules separate from presentation.
4. Test critical flows and error states.
5. Never commit secrets, API keys, customer data, or payment credentials.

There is no runnable application yet. Development setup instructions will be added after the technology stack is selected.
