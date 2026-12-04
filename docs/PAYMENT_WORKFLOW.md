# Payment Workflow

## Status: TBD
The checkout reference is a visual example, not an approved payment specification. Do not implement a gateway or assume UPI, cards, net banking, wallets, or cash on delivery until the business owner confirms them.

## Decisions required
- Merchant country, legal entity, settlement account.
- Gateway/provider and supported payment methods.
- Currency, tax, and invoice requirements.
- COD eligibility and restrictions, if any.
- Shipping fees and free-shipping rules.
- Discount/coupon rules.
- Refund, cancellation, partial refund, and return policies.
- Guest checkout policy and notification channels.

## Provider-neutral safe sequence
1. Customer reviews cart and submits delivery/contact details.
2. Server reloads product, price, discount, stock, and delivery data.
3. Server calculates the final payable amount.
4. Server creates a pending order or checkout intent according to provider guidance.
5. Server creates a payment session/reference without exposing secrets.
6. Customer completes payment using the provider's approved flow.
7. Server verifies provider response or signed webhook; browser redirect alone is not proof.
8. Server updates payment and order states idempotently.
9. Customer sees confirmation only after verified outcome.
10. Handle failed, abandoned, pending, duplicate, and delayed events safely.

Order creation timing and inventory reservation depend on the selected provider and fulfilment model.

## State separation
Payment and fulfilment/order status must be separate. Candidate payment states include created, pending, authorized, captured, failed, cancelled, refunded, and partially refunded. Candidate order states include pending, confirmed, processing, shipped, delivered, cancelled, and returned. Final states and transitions require business approval.

## Security
Keep secret keys server-side. Never collect or store card security codes or raw card credentials. Verify webhook signatures, use idempotency, reconcile delayed/conflicting events, and follow the provider's official integration documentation.
