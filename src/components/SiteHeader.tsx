import { useEffect, useRef, useState } from 'react'
import { getCartCount } from '../lib/storefront'
import { supabase } from '../lib/supabase'
import { ChevronDown, Headphones, Heart, LogOut, MapPin, Menu, Package, Search, ShieldCheck, ShoppingCart, UserRound, X } from 'lucide-react'

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [supportOpen, setSupportOpen] = useState(false)
  const [isSignedIn, setIsSignedIn] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)
  const [cartCount, setCartCount] = useState(getCartCount)
  const [cartBump, setCartBump] = useState(false)
  const accountMenuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const client = supabase
    if (!client) return
    let active = true
    const checkAdmin = async (signedIn: boolean) => {
      if (!signedIn) { if (active) setIsAdmin(false); return }
      const { data, error } = await client.rpc('is_admin')
      if (active) setIsAdmin(!error && data === true)
    }
    client.auth.getSession().then(({ data, error }) => {
      if (!active) return
      const signedIn = !error && Boolean(data.session)
      setIsSignedIn(signedIn)
      void checkAdmin(signedIn)
    })
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, session) => {
      const signedIn = Boolean(session)
      setIsSignedIn(signedIn)
      setIsAdmin(false)
      window.setTimeout(() => { void checkAdmin(signedIn) }, 0)
    })
    return () => { active = false; subscription.unsubscribe() }
  }, [])

  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !accountMenuRef.current?.contains(event.target)) {
        setAccountOpen(false)
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setAccountOpen(false)
        setSupportOpen(false)
      }
    }
    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  useEffect(() => {
    const updateCart = () => {
      setCartCount(getCartCount())
      setCartBump(true)
      window.setTimeout(() => setCartBump(false), 420)
    }
    window.addEventListener('toy-pitshop-cart-updated', updateCart)
    window.addEventListener('storage', updateCart)
    return () => {
      window.removeEventListener('toy-pitshop-cart-updated', updateCart)
      window.removeEventListener('storage', updateCart)
    }
  }, [])

  async function handleSignOut() {
    if (supabase) {
      const { error } = await supabase.auth.signOut()
      if (error) {
        console.error('[Toy Pitshop] Sign out failed:', error)
        return
      }
    }
    setAccountOpen(false)
    window.location.replace('/login')
  }

  return <>
    <header className="site-header">
      <a href="/" className="brand-lockup" aria-label="The Toy Pitshop home"><img className="brand-logo-image" src="/assets/login%20page%20logo.webp" alt="The Toy Pitshop — Collect the Thrill" /></a>
      <button className="mobile-menu" onClick={() => setOpen(!open)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}>{open ? <X/> : <Menu/>}</button>
      <nav className={open ? 'main-nav is-open' : 'main-nav'} aria-label="Main navigation">
        <a className="active" href="/" onClick={() => setOpen(false)}>HOME</a><a href="/category/die-cast" onClick={() => setOpen(false)}>DIE-CAST</a><a href="/category/rc-cars" onClick={() => setOpen(false)}>RC CARS</a><a href="/brands" onClick={() => setOpen(false)}>BRANDS</a>
      </nav>
      <form className="header-search" action="/search"><Search/><input name="q" type="search" placeholder="Search for cars, brands, models..."/></form>
      <div className="header-actions">
        <div className="account-menu-wrap" ref={accountMenuRef}>
          <button className={accountOpen ? 'account-trigger is-open' : 'account-trigger'} type="button" aria-haspopup="true" aria-expanded={accountOpen} onClick={() => setAccountOpen(!accountOpen)}>
            <UserRound/><span>Account</span><ChevronDown className="account-chevron"/>
          </button>
          {accountOpen && <div className="account-dropdown" role="menu">
            <div className="account-dropdown-heading"><span>{isSignedIn ? 'WELCOME BACK' : 'YOUR ACCOUNT'}</span><strong>{isSignedIn ? 'Manage your collection' : 'Sign in for the full experience'}</strong></div>
            {isAdmin && <a role="menuitem" className="account-admin-link" href="/admin" onClick={() => setAccountOpen(false)}><ShieldCheck/><span>Admin Control Centre</span></a>}
            <a role="menuitem" href="/profile" onClick={() => setAccountOpen(false)}><UserRound/><span>My Profile</span></a>
            <a role="menuitem" href="/orders" onClick={() => setAccountOpen(false)}><Package/><span>My Orders</span></a>
            <a role="menuitem" href="/wishlist" onClick={() => setAccountOpen(false)}><Heart/><span>Wishlist</span></a>
            <a role="menuitem" href="/addresses" onClick={() => setAccountOpen(false)}><MapPin/><span>Saved Addresses</span></a>
            <div className="account-dropdown-divider"/>
            {isSignedIn
              ? <button className="account-signout" type="button" role="menuitem" onClick={handleSignOut}><LogOut/><span>Sign Out</span></button>
              : <a className="account-login" role="menuitem" href="/login" onClick={() => setAccountOpen(false)}><LogOut/><span>Login / Sign Up</span></a>}
          </div>}
        </div>
        <button className="support-link" type="button" aria-label="Contact support" title="Contact support" aria-haspopup="dialog" aria-expanded={supportOpen} onClick={() => setSupportOpen(true)}><Headphones/></button>
        <a className="cart-link" href="/cart" aria-label="Shopping cart"><ShoppingCart/><span className={`cart-count ${cartBump ? 'is-bumping' : ''}`}>{cartCount}</span></a>
      </div>
    </header>
    {supportOpen && <div className="support-modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setSupportOpen(false) }}>
      <section className="support-modal" role="dialog" aria-modal="true" aria-labelledby="support-modal-title">
        <button className="support-modal-close" type="button" aria-label="Close support window" onClick={() => setSupportOpen(false)}><X/></button>
        <span className="support-modal-eyebrow">THE TOY PITSHOP</span>
        <h2 id="support-modal-title">Contact support</h2>
        <p>Need help with your collection or an order? Our support team is here to help.</p>
        <a href="mailto:hello@thetoypitshop.com">hello@thetoypitshop.com</a>
      </section>
    </div>}
  </>
}
