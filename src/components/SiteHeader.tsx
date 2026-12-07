import { useEffect, useState } from 'react'
import { getCartCount } from '../lib/storefront'
import { supabase } from '../lib/supabase'
import { ChevronDown, Headphones, Heart, LogOut, MapPin, Menu, Package, Search, ShoppingCart, UserRound, X } from 'lucide-react'

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [isSignedIn, setIsSignedIn] = useState(false)
  const [cartCount, setCartCount] = useState(getCartCount)
  const [cartBump, setCartBump] = useState(false)

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => setIsSignedIn(Boolean(data.session)))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsSignedIn(Boolean(session))
    })
    return () => subscription.unsubscribe()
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
    window.location.assign('/login')
  }

  return <header className="site-header">
    <a href="/" className="brand-lockup" aria-label="The Toy Pitshop home"><img className="brand-logo-image" src="/assets/login%20page%20logo.webp" alt="The Toy Pitshop — Collect the Thrill" /></a>
    <button className="mobile-menu" onClick={() => setOpen(!open)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}>{open ? <X/> : <Menu/>}</button>
    <nav className={open ? 'main-nav is-open' : 'main-nav'} aria-label="Main navigation">
      <a className="active" href="/">HOME</a><a href="/category/die-cast">DIE-CAST</a><a href="/category/rc-cars">RC CARS</a><a href="/brands">BRANDS</a>
    </nav>
    <form className="header-search" action="/search"><Search/><input name="q" type="search" placeholder="Search for cars, brands, models..."/></form>
    <div className="header-actions">
      <div className="account-menu-wrap">
        <button className={accountOpen ? 'account-trigger is-open' : 'account-trigger'} type="button" aria-haspopup="true" aria-expanded={accountOpen} onClick={() => setAccountOpen(!accountOpen)}>
          <UserRound/><span>Account</span><ChevronDown className="account-chevron"/>
        </button>
        {accountOpen && <div className="account-dropdown" role="menu">
          <div className="account-dropdown-heading"><span>{isSignedIn ? 'WELCOME BACK' : 'YOUR ACCOUNT'}</span><strong>{isSignedIn ? 'Manage your collection' : 'Sign in for the full experience'}</strong></div>
          <a role="menuitem" href="/profile"><UserRound/><span>My Profile</span></a>
          <a role="menuitem" href="/orders"><Package/><span>My Orders</span></a>
          <a role="menuitem" href="/wishlist"><Heart/><span>Wishlist</span></a>
          <a role="menuitem" href="/addresses"><MapPin/><span>Saved Addresses</span></a>
          <div className="account-dropdown-divider"/>
          {isSignedIn
            ? <button className="account-signout" type="button" role="menuitem" onClick={handleSignOut}><LogOut/><span>Sign Out</span></button>
            : <a className="account-login" role="menuitem" href="/login"><LogOut/><span>Login / Sign Up</span></a>}
        </div>}
      </div>
      <a className="support-link" href="mailto:hello@thetoypitshop.com" aria-label="Contact support" title="Contact support"><Headphones/></a>
      <a className="cart-link" href="/cart" aria-label="Shopping cart"><ShoppingCart/><span className={`cart-count ${cartBump ? 'is-bumping' : ''}`}>{cartCount}</span></a>
    </div>
  </header>
}
