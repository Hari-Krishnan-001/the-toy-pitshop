import { useEffect, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { AlertCircle, Phone, RefreshCw, ShieldCheck } from 'lucide-react'
import { supabase } from '../lib/supabase'

type AuthGateProps = { children: ReactNode }
type GateState = 'checking' | 'ready' | 'phone-required' | 'profile-error'

function getLoginUrl() {
  const returnTo = `${window.location.pathname}${window.location.search}${window.location.hash}`
  return `/login?next=${encodeURIComponent(returnTo)}`
}

export function AuthGate({ children }: AuthGateProps) {
  const [gateState, setGateState] = useState<GateState>('checking')
  const [userId, setUserId] = useState<string | null>(null)
  const [phone, setPhone] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function checkProfile() {
    if (!supabase) {
      window.location.replace(getLoginUrl())
      return
    }
    setGateState('checking')
    setError('')

    const { data: sessionData, error: sessionError } = await supabase.auth.getSession()
    const session = sessionData.session
    if (sessionError || !session) {
      window.location.replace(getLoginUrl())
      return
    }

    setUserId(session.user.id)
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('phone')
      .eq('id', session.user.id)
      .maybeSingle()

    if (profileError) {
      setError(profileError.message)
      setGateState('profile-error')
      return
    }
    if (!profile) {
      setError('Your customer profile could not be found. Please retry. If this continues, contact store support.')
      setGateState('profile-error')
      return
    }
    if (typeof profile.phone === 'string' && profile.phone.trim()) {
      setGateState('ready')
      return
    }
    setGateState('phone-required')
  }

  useEffect(() => {
    if (!supabase) {
      window.location.replace(getLoginUrl())
      return
    }
    let active = true
    void checkProfile()
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return
      if (event === 'SIGNED_OUT' || !session) window.location.replace(getLoginUrl())
    })
    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [])

  async function handlePhoneSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !userId || saving) return

    const digits = phone.replace(/\D/g, '')
    const localNumber = digits.startsWith('91') && digits.length === 12 ? digits.slice(2) : digits
    if (!/^[6-9]\d{9}$/.test(localNumber)) {
      setError('Enter a valid 10-digit Indian mobile number.')
      return
    }

    setSaving(true)
    setError('')
    const { data, error: updateError } = await supabase
      .from('profiles')
      .update({ phone: `+91${localNumber}` })
      .eq('id', userId)
      .select('id')
      .maybeSingle()

    if (updateError) {
      setError(updateError.message)
      setSaving(false)
      return
    }
    if (!data) {
      setError('We could not save your number. Please retry.')
      setSaving(false)
      return
    }
    setGateState('ready')
    setSaving(false)
  }

  if (gateState === 'ready') return <>{children}</>

  if (gateState === 'checking') {
    return (
      <main className="auth-page flex min-h-[100dvh] items-center justify-center" aria-live="polite">
        <span className="h-7 w-7 animate-spin rounded-full border-2 border-white/25 border-t-white" />
        <span className="sr-only">Checking your account…</span>
      </main>
    )
  }

  return (
    <main className="auth-page flex min-h-[100dvh] items-center justify-center px-4 py-8">
      <section className="phone-gate-card" aria-labelledby="phone-gate-title">
        <div className="phone-gate-icon"><Phone size={25} /></div>
        <p className="phone-gate-eyebrow">THE TOY PITSHOP · ACCOUNT SETUP</p>
        <h1 id="phone-gate-title">{gateState === 'phone-required' ? 'One last step.' : 'We need to check your account.'}</h1>
        <p className="phone-gate-description">
          {gateState === 'phone-required'
            ? 'Add your mobile number to complete your customer profile. This helps us contact you about orders and delivery.'
            : 'Your customer profile could not be loaded, so we have not let you continue to checkout.'}
        </p>

        {gateState === 'phone-required' ? (
          <form className="phone-gate-form" onSubmit={handlePhoneSubmit}>
            <label htmlFor="customer-phone">Mobile number</label>
            <div className="phone-gate-input-wrap">
              <span aria-hidden="true">+91</span>
              <input
                id="customer-phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                placeholder="98765 43210"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                maxLength={14}
                required
                aria-describedby="phone-gate-hint"
              />
            </div>
            <small id="phone-gate-hint">Your number is saved to your customer profile.</small>
            {error && <p className="phone-gate-error" role="alert"><AlertCircle size={16} />{error}</p>}
            <button className="phone-gate-submit" type="submit" disabled={saving}>
              {saving ? 'SAVING…' : 'SAVE & CONTINUE'}
            </button>
          </form>
        ) : (
          <>
            {error && <p className="phone-gate-error" role="alert"><AlertCircle size={16} />{error}</p>}
            <button className="phone-gate-submit" type="button" onClick={() => void checkProfile()}>
              <RefreshCw size={16} /> RETRY
            </button>
          </>
        )}
        <div className="phone-gate-privacy"><ShieldCheck size={15} /> Your account details stay private.</div>
      </section>
    </main>
  )
}
