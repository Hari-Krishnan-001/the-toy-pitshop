# Database Design (Conceptual)

Candidate entities only. This is not a migration or final schema. Field types, constraints, indexes, retention, and relationships must be finalized after workflows and technology are agreed.

## Catalogue
**Product:** ID, SKU, name, slug, description, category, brand, price, currency, status, media, stock reference, timestamps.

**Category:** name, slug, description, optional parent, display order, active state.

**Brand:** name, slug, logo/media, description, active state.

**Specifications:** use category-specific attributes. Die-Cast and RC products have different needs; choose typed specification tables or validated structured attributes after inspecting actual inventory.

## Customer
- Authentication identity using the provider's stable user ID.
- Customer profile.
- Address records and explicit default selection.
- Wishlist and wishlist items.

Do not use email address or display name as a durable account identifier.

## Cart and orders
- Cart and cart items.
- Order and order items.
- Delivery address snapshot.
- Price, discount, shipping, applicable tax/fee, and currency snapshots.
- Order status history.
- Shipment and tracking events when integration exists.

Order items preserve product name, SKU, and purchase price so later catalogue edits do not alter order history.

## Payments
Candidate fields: internal payment ID, order ID, provider, provider reference, amount, currency, status, idempotency reference, timestamps.

Never store raw card numbers, CVV, UPI PINs, passwords, or payment credentials. Store provider references and minimum reconciliation metadata only.

## Reviews, promotions, administration
- Product reviews with customer reference, rating, content, moderation state, timestamps.
- Promotions/coupons with validity, eligibility, usage limits, and rules.
- Roles/permissions and audit events for sensitive operations.

## Integrity and access
Define foreign keys, uniqueness, validation, least-privilege access, retention, deletion, backup, and recovery policies before launch.
