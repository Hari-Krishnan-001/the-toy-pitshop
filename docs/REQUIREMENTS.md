# Requirements

This document records requirements visible in the supplied design references and project brief. Business-specific policies remain subject to confirmation.

## Home
- Global navigation: logo, Home, Die-Cast, RC Cars, search, wishlist, cart, account.
- Hero with category calls to action.
- Die-Cast and RC Cars feature panels.
- Featured products, brands, and new arrivals.
- Store benefits, promotions, reviews, newsletter, and footer.
- Only show verified claims, genuine reviews, and active promotions.

## Die-Cast listing
- Category banner and breadcrumb.
- Product grid/list, result count, sorting, pagination or agreed incremental loading.
- Filters for scale, brand, price, vehicle type, material, availability, and rating when supported by catalogue data.
- Quick view, wishlist, add-to-cart, active-filter display, reset, and empty state.

## RC Cars listing
- Category banner and breadcrumb.
- Filters for vehicle type, scale, power, battery, speed, age group, brand, price, and RTR/kit status when supported by inventory.
- Relevant technical specifications on cards.
- Optional comparison with consistent fields.
- Quick view, wishlist, and add-to-cart.

## Product detail
- Image gallery and optional 3D viewer.
- Name, brand, SKU, price, valid discount, stock, and genuine rating data.
- Category-specific specifications.
- Quantity, wishlist, add-to-cart, and buy-now actions.
- Delivery checker only if a reliable serviceability source exists.
- Description, specifications, reviews, shipping/returns, box contents, related products.

## Cart and checkout
- Cart line items, quantity changes, removal, subtotal, discounts, shipping, fees/tax where applicable, and total.
- Validated contact and delivery details.
- Delivery options only where fulfilment is supported.
- Payment methods based on the selected provider and approved merchant policy.
- Final order review before submission.
- Handle pending, failed, cancelled, and successful payment states; prevent duplicate orders.
- Confirm success only after server-side verification.

## Customer account
- Sign up, login, logout, password reset.
- Optional social sign-in only if configured.
- Profile, saved addresses, wishlist, order history, order details, and tracking based on real fulfilment data.

## Administration (planned)
- Secure staff access and role permissions.
- Product/category/brand/specification management.
- Inventory, orders, promotions, customer support, and review moderation.
- Audit history for sensitive actions. Exact roles and workflows are TBD.

## Non-functional
- Responsive desktop, tablet, and mobile layouts.
- Accessible navigation, forms, labels, focus, and contrast.
- Search-engine-friendly product pages.
- Secure authentication, customer data, and payment handling.
- Optimized media, lazy loading, and bounded animation cost.
- Loading, empty, success, and error states.
- Tests for critical business logic and checkout.

## Open decisions
Technology stack, database, auth, hosting, payment gateway, shipping integration, tax/invoice requirements, inventory source, review policy, 3D assets/licensing, and admin roles.
