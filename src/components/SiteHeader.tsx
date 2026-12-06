import { useEffect, useState } from 'react'
import { getCartCount } from '../lib/storefront'
import { Heart, Menu, Search, ShoppingCart, UserRound, X } from 'lucide-react'

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const [cartCount, setCartCount] = useState(getCartCount)
  const [cartBump, setCartBump] = useState(false)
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
  return <header className="site-header">
    <a href="/" className="brand-lockup" aria-label="The Toy Pitshop home"><img className="brand-logo-image" src="/assets/login%20page%20logo.webp" alt="The Toy Pitshop — Collect the Thrill" /></a>
    <button className="mobile-menu" onClick={()=>setOpen(!open)} aria-label={open?'Close menu':'Open menu'} aria-expanded={open}>{open?<X/>:<Menu/>}</button>
    <nav className={open?'main-nav is-open':'main-nav'} aria-label="Main navigation">
      <a className="active" href="/">HOME</a><a href="/category/die-cast">DIE-CAST</a><a href="/category/rc-cars">RC CARS</a><a href="/brands">BRANDS</a>
    </nav>
    <form className="header-search" action="/search"><Search/><input name="q" type="search" placeholder="Search for cars, brands, models..."/></form>
    <div className="header-actions"><a href="/wishlist" aria-label="Wishlist"><Heart/></a><a href="/cart" aria-label="Shopping cart"><ShoppingCart/><span className={`cart-count ${cartBump ? "is-bumping" : ""}`}>{cartCount}</span></a><a className="login-link" href="/login"><UserRound/><span>Login</span></a></div>
  </header>
}
