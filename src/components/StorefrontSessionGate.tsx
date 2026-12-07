import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { supabase } from '../lib/supabase'

type StorefrontSessionGateProps = { children: ReactNode }

function getLoginUrl() {
  const returnTo = `${window.location.pathname}${window.location.search}${window.location.hash}`
  return `/login?next=${encodeURIComponent(returnTo)}`
}

/** Require an authenticated Supabase session before rendering any storefront route. */
export function StorefrontSessionGate({ children }: StorefrontSessionGateProps) {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!supabase) {
      window.location.replace(getLoginUrl())
      return
    }

    let active = true
    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return
      if (error || !data.session) {
        window.location.replace(getLoginUrl())
        return
      }
      setReady(true)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return
      if (event === 'SIGNED_OUT' || !session) {
        window.location.replace(getLoginUrl())
      } else {
        setReady(true)
      }
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  if (!ready) {
    return <main className="auth-page flex min-h-[100dvh] items-center justify-center" aria-live="polite">
      <span className="h-7 w-7 animate-spin rounded-full border-2 border-white/25 border-t-white" />
      <span className="sr-only">Checking your account…</span>
    </main>
  }

  return <>{children}</>
}
