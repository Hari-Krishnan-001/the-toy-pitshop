import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowLeft, CheckCircle2, Eye, EyeOff, LockKeyhole, Mail, Phone, ShieldCheck, Truck, RotateCcw, UserRound } from 'lucide-react'
import { CarMark } from './CarMark'
import { AuthVideoBackground } from './AuthVideoBackground'
import { sendPasswordReset, signInWithEmail, signInWithGoogle, signUpWithEmail, updatePassword } from '../lib/auth'

type Mode = 'login' | 'signup' | 'forgot' | 'reset'

export function AuthPage() {
  const path = window.location.pathname
  const [mode, setMode] = useState<Mode>(path === '/signup' ? 'signup' : path === '/reset-password' ? 'reset' : 'login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState(() => localStorage.getItem('toy-pitshop-email') ?? '')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberEmail, setRememberEmail] = useState(true)
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const title = mode === 'signup' ? 'Create account' : mode === 'forgot' ? 'Reset password' : mode === 'reset' ? 'Choose a new password' : 'Welcome back'
    document.title = `${title} | The Toy Pitshop`
  }, [mode])

  function switchMode(next: Mode) {
    setMode(next)
    setMessage('')
    setError('')
    setPassword('')
    setConfirmPassword('')
    if (next === 'signup') window.history.replaceState({}, '', '/signup')
    else if (next === 'login') window.history.replaceState({}, '', '/login')
    else if (next === 'reset') window.history.replaceState({}, '', '/reset-password')
  }

  function validateEmail(value: string) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setMessage('')
    if (!validateEmail(email.trim())) { setError('Enter a valid email address.'); return }
    if (mode === 'signup' && (!name.trim() || !/^\+?[0-9\s-]{10,15}$/.test(phone.trim()))) {
      setError('Enter your name and a valid phone number.'); return
    }
    if (mode === 'signup' && password.length < 8) { setError('Password must contain at least 8 characters.'); return }
    if ((mode === 'signup' || mode === 'reset') && password !== confirmPassword) { setError('Passwords do not match.'); return }
    if (mode === 'signup' && !acceptedTerms) { setError('Please accept the Terms and Privacy Policy to continue.'); return }

    setBusy(true)
    try {
      if (mode === 'login') {
        const { error: authError } = await signInWithEmail(email.trim(), password)
        if (authError) throw authError
        if (rememberEmail) localStorage.setItem('toy-pitshop-email', email.trim())
        else localStorage.removeItem('toy-pitshop-email')
        window.location.assign('/')
      } else if (mode === 'signup') {
        const { data, error: authError } = await signUpWithEmail(name.trim(), email.trim(), phone.trim(), password)
        if (authError) throw authError
        if (data.session) window.location.assign('/')
        else setMessage('Account created. Check your inbox to confirm your email, then sign in.')
      } else if (mode === 'forgot') {
        const { error: authError } = await sendPasswordReset(email.trim())
        if (authError) throw authError
        setMessage('If an account exists for that email, a password reset link has been sent.')
      } else {
        const { error: authError } = await updatePassword(password)
        if (authError) throw authError
        switchMode('login')
        setMessage('Password updated successfully. You can now sign in.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  async function handleGoogle() {
    setError('')
    setBusy(true)
    try {
      const { error: authError } = await signInWithGoogle()
      if (authError) throw authError
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in could not be started.')
      setBusy(false)
    }
  }

  const isSignup = mode === 'signup'
  const isReset = mode === 'reset'
  const isForgot = mode === 'forgot'
  const inputClass = 'h-[52px] w-full rounded-xl border border-white/[0.09] bg-white/[0.04] pl-11 pr-11 text-base text-white outline-none transition duration-150 placeholder:text-zinc-600 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15'
  const labelClass = 'mb-2 block text-sm font-medium text-zinc-300'

  return (
    <main className="relative isolate min-h-[100svh] overflow-hidden bg-pit-950 font-sans text-white">
      <AuthVideoBackground />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[rgba(5,5,6,0.58)]" />

      <header className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
        <a href="/" className="inline-flex items-center gap-2.5 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-500" aria-label="The Toy Pitshop home">
          <CarMark />
          <span className="font-semibold tracking-tight text-white">The Toy <span className="text-zinc-400">Pitshop</span><small className="mt-1 block text-[9px] font-medium tracking-[0.16em] text-zinc-400">COLLECT THE THRILL</small></span>
        </a>
        <a href="/" className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-medium text-zinc-300 transition hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-500">
          <ArrowLeft size={15} /> <span>Back to shop</span>
        </a>
      </header>

      <div className="relative mx-auto grid min-h-[100svh] max-w-[1440px] grid-cols-1 items-center gap-10 px-4 pb-8 pt-24 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(400px,440px)] lg:gap-16 lg:px-14 lg:py-28">
        <section className="hidden max-w-2xl self-center lg:block">
          <span className="mb-5 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-zinc-300">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-500" /> The collector's garage
          </span>
          <h1 className="max-w-xl text-5xl font-semibold leading-[1.04] tracking-[-0.045em] text-white xl:text-[56px]">Collect the details.</h1>
          <p className="mt-5 max-w-md text-base leading-7 text-zinc-300">Discover the machines you love, keep your collection close, and find your next favourite.</p>
          <div className="mt-10 flex items-center gap-3 text-sm text-zinc-400">
            <span className="h-px w-9 bg-brand-500" /> Made for the love of machines
          </div>
        </section>

        <section className="w-full self-center lg:justify-self-end">
          <div className="auth-card mx-auto w-full max-w-[440px] rounded-[20px] border border-white/[0.08] bg-[rgba(15,15,17,0.78)] p-6 shadow-card backdrop-blur-2xl sm:p-8 lg:p-10">
            <div className="mb-7 lg:hidden">
              <div className="mb-5 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-500" /> The collector's garage
              </div>
              <h1 className="text-3xl font-semibold tracking-[-0.04em] text-white">Collect the details.</h1>
              <p className="mt-2 text-sm leading-6 text-zinc-400">Your next favourite machine is closer than you think.</p>
            </div>

            <div className="mb-7">
              <p className="text-sm font-medium text-zinc-400">{isSignup ? 'Welcome to the garage' : isForgot || isReset ? 'Account recovery' : 'Welcome back'}</p>
              <h2 className="mt-2 text-[34px] font-semibold leading-tight tracking-[-0.045em] text-white">
                {isSignup ? 'Create your account' : isForgot ? 'Reset your password' : isReset ? 'Choose a new password' : 'Sign in'}
              </h2>
              <p className="mt-2 text-[15px] leading-6 text-zinc-400">
                {isSignup ? 'Save your favourites and keep your collection in one place.' : isForgot ? 'We’ll send you a secure link to reset your password.' : isReset ? 'Choose a strong password for your account.' : 'Sign in to continue your collecting journey.'}
              </p>
            </div>

            {!isForgot && !isReset && (
              <div className="auth-segment mb-6 grid grid-cols-2 rounded-xl bg-white/[0.055] p-1" role="tablist" aria-label="Authentication mode">
                <span className={`auth-segment-thumb ${isSignup ? 'is-signup' : ''}`} aria-hidden="true" />
                <button type="button" role="tab" aria-selected={!isSignup} className={`relative z-10 min-h-11 rounded-[10px] px-2 text-sm font-semibold transition-colors ${!isSignup ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'}`} onClick={() => switchMode('login')}>Sign in</button>
                <button type="button" role="tab" aria-selected={isSignup} className={`relative z-10 min-h-11 rounded-[10px] px-2 text-sm font-semibold transition-colors ${isSignup ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'}`} onClick={() => switchMode('signup')}>Create account</button>
              </div>
            )}

            <form className="grid gap-4" onSubmit={handleSubmit} noValidate>
              {isSignup && <label className="block"><span className={labelClass}>Full name</span><span className="relative block"><UserRound className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" size={17} /><input className={inputClass} autoComplete="name" value={name} onChange={e => setName(e.target.value)} placeholder="Your name" required /></span></label>}
              <label className="block"><span className={labelClass}>Email address</span><span className="relative block"><Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" size={17} /><input className={inputClass} type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required /></span></label>
              {isSignup && <label className="block"><span className={labelClass}>Phone number</span><span className="relative block"><Phone className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" size={17} /><input className={inputClass} type="tel" autoComplete="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+91 98765 43210" required /></span></label>}
              {!isForgot && <label className="block"><span className={labelClass}>{isReset ? 'New password' : 'Password'}</span><span className="relative block"><LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" size={17} /><input className={inputClass} type={showPassword ? 'text' : 'password'} autoComplete={isSignup || isReset ? 'new-password' : 'current-password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 8 characters" required minLength={8} /><button type="button" className="absolute right-2 top-1/2 grid min-h-10 min-w-10 -translate-y-1/2 place-items-center rounded-lg text-zinc-500 transition hover:text-white" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>}
              {(isSignup || isReset) && <label className="block"><span className={labelClass}>Confirm password</span><span className="relative block"><LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" size={17} /><input className={inputClass} type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Re-enter your password" required /></span></label>}

              {!isSignup && !isForgot && !isReset && <div className="flex flex-wrap items-center justify-between gap-3 pt-0.5"><label className="flex min-h-8 items-center gap-2 text-sm text-zinc-400"><input className="h-4 w-4 accent-brand-500" type="checkbox" checked={rememberEmail} onChange={e => setRememberEmail(e.target.checked)} /> Remember my email</label><button type="button" className="text-sm font-medium text-zinc-200 underline-offset-4 transition hover:text-white hover:underline" onClick={() => switchMode('forgot')}>Forgot password?</button></div>}
              {isSignup && <label className="flex items-start gap-2 pt-1 text-sm leading-5 text-zinc-400"><input className="mt-1 h-4 w-4 shrink-0 accent-brand-500" type="checkbox" checked={acceptedTerms} onChange={e => setAcceptedTerms(e.target.checked)} /> <span>I agree to the <a className="text-zinc-200 underline underline-offset-4 hover:text-white" href="/terms">Terms</a> and <a className="text-zinc-200 underline underline-offset-4 hover:text-white" href="/privacy">Privacy Policy</a>.</span></label>}
              {error && <p className="rounded-xl border border-red-400/20 bg-red-400/10 px-3 py-2.5 text-sm leading-5 text-red-200" role="alert">{error}</p>}
              {message && <p className="flex items-start gap-2 rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-3 py-2.5 text-sm leading-5 text-emerald-200" role="status"><CheckCircle2 className="mt-0.5 shrink-0" size={16} />{message}</p>}
              <button className="inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#ed493f] to-brand-600 px-4 text-[15px] font-semibold text-white shadow-[0_8px_24px_rgba(229,55,43,0.18)] transition duration-150 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(229,55,43,0.25)] disabled:cursor-wait disabled:opacity-65" type="submit" disabled={busy}>
                {busy && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/35 border-t-white" />}
                {busy ? 'Please wait…' : isSignup ? 'Create account' : isForgot ? 'Send reset link' : isReset ? 'Update password' : 'Sign in'}
              </button>
            </form>

            {!isForgot && !isReset && <>
              <div className="my-6 flex items-center gap-3 text-xs text-zinc-500"><span className="h-px flex-1 bg-white/[0.09]" /><span>or</span><span className="h-px flex-1 bg-white/[0.09]" /></div>
              <button className="flex h-[52px] w-full items-center justify-center gap-3 rounded-xl border border-white/[0.12] bg-white/[0.035] text-sm font-semibold text-zinc-100 transition hover:border-white/25 hover:bg-white/[0.07] disabled:cursor-wait disabled:opacity-60" type="button" onClick={handleGoogle} disabled={busy}>
                <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" aria-hidden="true"><path fill="#4285F4" d="M21.6 12.23c0-.72-.06-1.41-.18-2.08H12v3.94h5.38a4.6 4.6 0 0 1-2 3.02v2.55h3.24c1.9-1.75 2.98-4.33 2.98-7.43Z"/><path fill="#34A853" d="M12 22c2.7 0 4.96-.9 6.62-2.34l-3.24-2.55c-.9.6-2.04.96-3.38.96-2.6 0-4.8-1.76-5.6-4.12H3.05v2.63A10 10 0 0 0 12 22Z"/><path fill="#FBBC05" d="M6.4 13.95a6 6 0 0 1 0-3.9V7.42H3.05a10 10 0 0 0 0 9.16l3.35-2.63Z"/><path fill="#EA4335" d="M12 5.93c1.47 0 2.8.5 3.84 1.52l2.88-2.88A9.63 9.63 0 0 0 12 2a10 10 0 0 0-8.95 5.42L6.4 10.05c.8-2.36 3-4.12 5.6-4.12Z"/></svg>
                Continue with Google
              </button>
            </>}

            {(isForgot || isReset) && <button type="button" className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 text-sm font-medium text-zinc-300 transition hover:text-white" onClick={() => switchMode('login')}><ArrowLeft size={16} /> Back to sign in</button>}

            <div className="mt-7 grid grid-cols-3 gap-2 border-t border-white/[0.08] pt-5">
              <div className="flex flex-col items-center gap-1.5 text-center text-[11px] text-zinc-400"><ShieldCheck size={17} className="text-zinc-300" /><span>Secure checkout</span></div>
              <div className="flex flex-col items-center gap-1.5 text-center text-[11px] text-zinc-400"><Truck size={17} className="text-zinc-300" /><span>Free shipping over ₹X</span></div>
              <div className="flex flex-col items-center gap-1.5 text-center text-[11px] text-zinc-400"><RotateCcw size={17} className="text-zinc-300" /><span>Easy returns</span></div>
            </div>
            <p className="mt-5 text-center text-[11px] leading-5 text-zinc-500">By continuing, you agree to The Toy Pitshop's account terms.</p>
          </div>
        </section>
      </div>
    </main>
  )
}
