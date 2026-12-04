# Security and Privacy Requirements

## Identity and access
- Use a maintained authentication solution.
- Enforce authorization server-side for every protected operation.
- Apply least privilege to customers, staff, and administrators.
- Do not rely on client-side route guards or hidden UI as security.
- Protect account recovery and session lifecycle.

## Customer data
- Collect only data needed for fulfilment and support.
- Restrict profile, address, and order access to the owner and authorized staff.
- Avoid exposing personal data in URLs, logs, analytics, or errors.
- Define privacy notice, consent, retention, export, and deletion workflows before launch.

## Commerce integrity
- Recalculate prices, discounts, shipping, and totals on the server.
- Validate stock and quantity before confirmation.
- Prevent duplicate submissions and replayed payment events.
- Verify payment callbacks/webhooks.
- Audit refunds, price changes, stock changes, and administrative overrides.

## Application security
- Validate untrusted input.
- Use parameterized database access.
- Apply CSRF protection where relevant.
- Configure HTTPS, secure cookies, and security headers.
- Rate-limit authentication, password reset, and sensitive endpoints.
- Protect against XSS, injection, broken access control, and insecure direct object references.
- Keep dependencies updated.

## Secrets and operations
Never commit environment files, API keys, private keys, service-role credentials, or gateway secrets. Isolate secrets per environment, restrict production access, enable backups, and define incident response and credential rotation. Do not use real customer/payment data in test fixtures.

## Release gate
Before production, test authorization, checkout/payment, dependencies, backup/restore, and privacy/security controls.
