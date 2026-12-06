export function OrderAccessPage() {
  return (
    <main className="auth-page flex min-h-[100dvh] items-center justify-center px-4 py-8">
      <section className="phone-gate-card" aria-labelledby="checkout-title">
        <p className="phone-gate-eyebrow">THE TOY PITSHOP · SECURE CHECKOUT</p>
        <h1 id="checkout-title">You’re signed in.</h1>
        <p className="phone-gate-description">
          Your account is ready to place an order. The checkout and order-submission flow is still being built, so no order has been placed.
        </p>
        <a className="phone-gate-submit" href="/">CONTINUE SHOPPING</a>
      </section>
    </main>
  )
}
