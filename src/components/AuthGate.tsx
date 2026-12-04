import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { supabase } from '../lib/supabase'
import { AuthPage } from './AuthPage'

type AuthGateProps = { children: ReactNode }

export function AuthGate({ children }: AuthGateProps) {
  const [checking, setChecking] = useState(true)
  const [allowed, setAllowed] = useState(false)

  useEffect(() => {
    if (!supabase) {
      window.location.replace('/login')
      return
    }

    let active = true

    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return
      if (error || !data.session) {
        window.location.replace('/login')
        return
      }
      setAllowed(true)
      setChecking(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return
      if (event === 'SIGNED_OUT' || !session) {
        setAllowed(false)
        window.location.replace('/login')
      }
    })

    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [])

  if (checking || !allowed) {
    return (
      <main className="auth-page flex min-h-[100dvh] items-center justify-center" aria-live="polite">
        <span className="h-7 w-7 animate-spin rounded-full border-2 border-white/25 border-t-white" />
        <span className="sr-only">Checking your sign-in…</span>
      </main>
    )
  }

  return <>{children}</>
}
