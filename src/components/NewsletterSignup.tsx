import { useState, type FormEvent } from 'react'
import { ArrowRight, Check } from 'lucide-react'
import { supabase } from '../lib/supabase'

type SignupState = 'idle' | 'loading' | 'success' | 'duplicate' | 'error'

export function NewsletterSignup() {
  const [email, setEmail] = useState('')
  const [state, setState] = useState<SignupState>('idle')
  const [message, setMessage] = useState('')
  const [validationError, setValidationError] = useState('')

  async function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const normalizedEmail = email.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setValidationError('Please enter a valid email address.')
      setState('idle')
      setMessage('')
      return
    }
    setValidationError('')
    if (!supabase) {
      setState('error')
      setMessage('Sign-up is temporarily unavailable. Please try again later.')
      return
    }

    setState('loading')
    setMessage('')
    const { error } = await supabase.from('newsletter_subscribers').insert({ email: normalizedEmail })
    if (error?.code === '23505') {
      setState('duplicate')
      setMessage("You're already subscribed.")
    } else if (error) {
      console.error('[Toy Pitshop] Newsletter subscription failed:', error)
      setState('error')
      setMessage('We could not save your email just now. Please try again in a moment.')
    } else {
      setState('success')
      setMessage("You're on the grid!")
      setEmail('')
    }
  }

  function handleEmailChange(value: string) {
    setEmail(value)
    if (validationError) setValidationError('')
    if (state !== 'idle') {
      setState('idle')
      setMessage('')
    }
  }

  const describedBy = validationError ? 'site-footer-newsletter-error' : 'site-footer-newsletter-help'

  return (
    <section className="newsletter-section site-footer-newsletter" aria-labelledby="site-footer-newsletter-title">
      <div className="site-footer-newsletter__copy">
        <div className="site-footer-newsletter__icon" aria-hidden="true">
          <svg viewBox="0 0 40 40"><path d="M5 23h5l5-7c1-2 3-3 5-3h9c3 0 5 1 7 4l3 6h2v7H5z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/><circle cx="13" cy="30" r="3" fill="#151515" stroke="currentColor" strokeWidth="1.7"/><circle cx="33" cy="30" r="3" fill="#151515" stroke="currentColor" strokeWidth="1.7"/></svg>
        </div>
        <div>
          <h2 id="site-footer-newsletter-title">STAY IN THE <em>PIT LANE</em></h2>
          <p>Get updates on new arrivals, exclusive deals and special offers.</p>
        </div>
      </div>
      <form className="site-footer-newsletter__form" onSubmit={subscribe} noValidate aria-busy={state === "loading"}>
        <label className="site-footer-newsletter__sr-only" htmlFor="site-footer-newsletter-email">Email address</label>
        <div className="site-footer-newsletter__input-row">
          <input
            id="site-footer-newsletter-email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="Enter your email address"
            value={email}
            onChange={event => handleEmailChange(event.target.value)}
            aria-invalid={Boolean(validationError)}
            aria-describedby={describedBy}
            required
          />
          <button type="submit" aria-label="Subscribe to newsletter" disabled={state === 'loading'}>
            {state === 'loading' ? <span className="site-footer-newsletter__spinner" aria-hidden="true" /> : <ArrowRight size={19} aria-hidden="true" />}
          </button>
        </div>
        <p id="site-footer-newsletter-help" className="site-footer-newsletter__consent">By subscribing you agree to receive emails. Unsubscribe anytime.</p>
        {validationError && <p id="site-footer-newsletter-error" className="site-footer-newsletter__message is-error" role="alert">{validationError}</p>}
        <div className={`site-footer-newsletter__status ${state}`} role="status" aria-live="polite" aria-atomic="true">
          {state === 'success' && <span className="site-footer-newsletter__checkered" aria-hidden="true"><i/><i/><i/><i/><i/><i/></span>}
          {state === 'success' && <Check size={15} aria-hidden="true" />}
          {message}
        </div>
      </form>
    </section>
  )
}
