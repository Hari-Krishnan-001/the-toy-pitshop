import { useState } from 'react'
import { Heart, Menu, Search, ShoppingCart, UserRound, X } from 'lucide-react'
import { CarMark } from './CarMark'

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  return <header className="site-header">
    <a href="/" className="brand-lockup" aria-label="The Toy Pitshop home"><CarMark/><span>THE TOY <b>PITSHOP</b><small>COLLECT THE THRILL</small></span></a>
    <button className="mobile-menu" onClick={()=>setOpen(!open)} aria-label={open?'Close menu':'Open menu'} aria-expanded={open}>{open?<X/>:<Menu/>}</button>
    <nav className={open?'main-nav is-open':'main-nav'} aria-label="Main navigation">
      <a className="active" href="/">HOME</a><a href="/category/die-cast">DIE-CAST⌄</a><a href="/category/rc-cars">RC CARS⌄</a><a href="/brands">BRANDS</a>
    </nav>
    <form className="header-search" action="/search"><Search/><input name="q" type="search" placeholder="Search for cars, brands, models..."/></form>
    <div className="header-actions"><a href="/wishlist" aria-label="Wishlist"><Heart/></a><a href="/cart" aria-label="Shopping cart"><ShoppingCart/><span className="cart-count">0</span></a><a className="login-link" href="/login"><UserRound/><span>Login</span></a></div>
  </header>
}
