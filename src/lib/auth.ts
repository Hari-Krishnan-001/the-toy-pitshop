import { supabase } from './supabase'

function getClient() {
  if (!supabase) throw new Error('Authentication is not configured yet. Please try again later.')
  return supabase
}

export async function signInWithEmail(email: string, password: string) {
  return getClient().auth.signInWithPassword({ email, password })
}

export async function signUpWithEmail(name: string, email: string, phone: string, password: string) {
  return getClient().auth.signUp({
    email,
    password,
    options: {
      data: { full_name: name, phone },
      emailRedirectTo: window.location.origin,
    },
  })
}

export async function signInWithGoogle() {
  return getClient().auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: window.location.origin },
  })
}

export async function sendPasswordReset(email: string) {
  return getClient().auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  })
}

export async function updatePassword(password: string) {
  return getClient().auth.updateUser({ password })
}
