import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowLeft, Eye, EyeOff, LockKeyhole, Mail, UserRound, Phone, CheckCircle2 } from 'lucide-react'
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
        setMessage('Password updated successfully. You can now sign in.')
        switchMode('login')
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

  return (
    <main className="auth-page">
      <AuthVideoBackground />
      <a className="auth-back-home" href="/" aria-label="Back to home"><ArrowLeft size={17} /> <span>BACK TO SHOP</span></a>
      <section className="auth-story">
        <a href="/" className="auth-brand"><CarMark /><span>THE TOY <b>PITSHOP</b><small>COLLECT THE THRILL</small></span></a>
        <div className="auth-story-copy">
          <span className="auth-kicker">THE COLLECTOR'S GARAGE</span>
          <h1>SMALL SCALE.<br /><em>BIG</em> PASSION.</h1>
          <p>Every legend starts somewhere. Find your next favourite machine and make room for one more.</p>
          <div className="auth-story-rule"><span /> BUILT FOR THOSE WHO NEVER OUTGREW THE DRIVE</div>
        </div>
        <div className="auth-story-foot">DIE-CAST LEGENDS <i /> RC MACHINES <i /> COLLECTOR CULTURE</div>
      </section>

      <section className="auth-panel-wrap">
        <div className="auth-panel">
          <div className="auth-mobile-brand"><CarMark /><span>THE TOY <b>PITSHOP</b><small>COLLECT THE THRILL</small></span></div>
          <div className="auth-panel-heading">
            <span className="auth-kicker">{isSignup ? 'JOIN THE GARAGE' : isForgot || isReset ? 'ACCOUNT RECOVERY' : 'GOOD TO HAVE YOU BACK'}</span>
            <h2>{isSignup ? 'CREATE ACCOUNT' : isForgot ? 'FORGOT PASSWORD?' : isReset ? 'NEW PASSWORD' : 'WELCOME BACK'}</h2>
            <p>{isSignup ? 'Create your account and start your collection.' : isForgot ? 'We will send you a link to reset your password.' : isReset ? 'Choose a strong password for your account.' : 'Sign in to continue your collecting journey.'}</p>
          </div>

          {!isForgot && !isReset && (
            <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
              <button type="button" className={!isSignup ? 'selected' : ''} onClick={() => switchMode('login')}>SIGN IN</button>
              <button type="button" className={isSignup ? 'selected' : ''} onClick={() => switchMode('signup')}>CREATE ACCOUNT</button>
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {isSignup && <label className="auth-field"><span>FULL NAME</span><div><UserRound size={17} /><input autoComplete="name" value={name} onChange={e => setName(e.target.value)} placeholder="Your name" required /></div></label>}
            <label className="auth-field"><span>EMAIL ADDRESS</span><div><Mail size={17} /><input type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required /></div></label>
            {isSignup && <label className="auth-field"><span>PHONE NUMBER</span><div><Phone size={17} /><input type="tel" autoComplete="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+91 98765 43210" required /></div></label>}
            {!isForgot && <label className="auth-field"><span>{isReset ? 'NEW PASSWORD' : 'PASSWORD'}</span><div><LockKeyhole size={17} /><input type={showPassword ? 'text' : 'password'} autoComplete={isSignup ? 'new-password' : isReset ? 'new-password' : 'current-password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 8 characters" required minLength={8} /><button type="button" className="auth-eye" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>}
            {(isSignup || isReset) && <label className="auth-field"><span>CONFIRM PASSWORD</span><div><LockKeyhole size={17} /><input type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Re-enter your password" required /></div></label>}
            {!isSignup && !isForgot && !isReset && <div className="auth-options"><label className="auth-check"><input type="checkbox" checked={rememberEmail} onChange={e => setRememberEmail(e.target.checked)} /> Remember my email</label><button type="button" onClick={() => switchMode('forgot')}>FORGOT PASSWORD?</button></div>}
            {isSignup && <label className="auth-check auth-terms"><input type="checkbox" checked={acceptedTerms} onChange={e => setAcceptedTerms(e.target.checked)} /> I agree to the <a href="/terms">Terms</a> and <a href="/privacy">Privacy Policy</a>.</label>}
            {error && <p className="auth-feedback is-error" role="alert">{error}</p>}
            {message && <p className="auth-feedback is-success" role="status"><CheckCircle2 size={16} /> {message}</p>}
            <button className="auth-submit" type="submit" disabled={busy}>{busy ? 'PLEASE WAIT…' : isSignup ? 'CREATE ACCOUNT' : isForgot ? 'SEND RESET LINK' : isReset ? 'UPDATE PASSWORD' : 'SIGN IN'} <span>↗</span></button>
          </form>

          {!isForgot && !isReset && <>
            <div className="auth-divider"><span /> OR CONTINUE WITH <span /></div>
            <button className="auth-google" type="button" onClick={handleGoogle} disabled={busy}><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M21.6 12.23c0-.72-.06-1.41-.18-2.08H12v3.94h5.38a4.6 4.6 0 0 1-2 3.02v2.55h3.24c1.9-1.75 2.98-4.33 2.98-7.43Z"/><path fill="#34A853" d="M12 22c2.7 0 4.96-.9 6.62-2.34l-3.24-2.55c-.9.6-2.04.96-3.38.96-2.6 0-4.8-1.76-5.6-4.12H3.05v2.63A10 10 0 0 0 12 22Z"/><path fill="#FBBC05" d="M6.4 13.95a6 6 0 0 1 0-3.9V7.42H3.05a10 10 0 0 0 0 9.16l3.35-2.63Z"/><path fill="#EA4335" d="M12 5.93c1.47 0 2.8.5 3.84 1.52l2.88-2.88A9.63 9.63 0 0 0 12 2a10 10 0 0 0-8.95 5.42L6.4 10.05c.8-2.36 3-4.12 5.6-4.12Z"/></svg> CONTINUE WITH GOOGLE</button>
          </>}
          {(isForgot || isReset) && <button type="button" className="auth-return" onClick={() => switchMode('login')}><ArrowLeft size={15} /> BACK TO SIGN IN</button>}
          <p className="auth-legal">By continuing, you agree to The Toy Pitshop's account terms.</p>
        </div>
      </section>
    </main>
  )
}
