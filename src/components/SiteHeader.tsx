import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Heart, Menu, Search, ShoppingCart, UserRound, X } from 'lucide-react'
import { getCartCount } from '../lib/storefront'

const navigation = [
  { label: 'HOME', href: '/' },
  { label: 'DIE-CAST', href: '/category/die-cast' },
  { label: 'RC CARS', href: '/category/rc-cars' },
  { label: 'BRANDS', href: '/brands' },
]

function isCurrentRoute(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`)
}

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [cartCount, setCartCount] = useState(getCartCount)
  const [cartBump, setCartBump] = useState(false)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const drawerRef = useRef<HTMLElement>(null)
  const searchPanelRef = useRef<HTMLDivElement>(null)
  const searchTriggerRef = useRef<HTMLButtonElement>(null)
  const menuTriggerRef = useRef<HTMLButtonElement>(null)
  const overlayOpen = menuOpen || searchOpen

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

  useEffect(() => {
    if (!overlayOpen) return
    const appShell = document.querySelector<HTMLElement>('.app-shell')
    const previousOverflow = document.body.style.overflow
    if (appShell) appShell.inert = true
    document.body.style.overflow = 'hidden'
    const activePanel = menuOpen ? drawerRef.current : searchPanelRef.current
    const focusTarget = menuOpen ? drawerRef.current?.querySelector<HTMLElement>('a') : searchInputRef.current
    focusTarget?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        setMenuOpen(false)
        setSearchOpen(false)
        return
      }
      if (event.key !== 'Tab' || !activePanel) return
      const focusable = Array.from(activePanel.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input:not([disabled]),[tabindex]:not([tabindex="-1"])'))
      if (!focusable.length) { event.preventDefault(); return }
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      if (appShell) appShell.inert = false
      if (menuOpen) menuTriggerRef.current?.focus()
      else if (searchOpen) searchTriggerRef.current?.focus()
    }
  }, [overlayOpen, menuOpen, searchOpen])

  function openSearch() {
    setMenuOpen(false)
    setSearchOpen(true)
  }
  function openMenu() {
    setSearchOpen(false)
    setMenuOpen(true)
  }
  function closeOverlays() {
    setMenuOpen(false)
    setSearchOpen(false)
  }

  return <>
    <header className="site-header">
      <a href="/" className="brand-lockup" aria-label="The Toy Pitshop home"><img className="brand-logo-image" src="/assets/login%20page%20logo.webp" alt="The Toy Pitshop — Collect the Thrill" /></a>
      <button ref={searchTriggerRef} className="mobile-search-toggle" type="button" onClick={openSearch} aria-label="Open search" aria-expanded={searchOpen} aria-controls="mobile-search-panel"><Search size={21}/></button>
      <nav className="main-nav" aria-label="Main navigation">
        <a className={isCurrentRoute(window.location.pathname, '/') ? 'active' : ''} href="/">HOME</a><a className={isCurrentRoute(window.location.pathname, '/category/die-cast') ? 'active' : ''} href="/category/die-cast">DIE-CAST</a><a className={isCurrentRoute(window.location.pathname, '/category/rc-cars') ? 'active' : ''} href="/category/rc-cars">RC CARS</a><a className={isCurrentRoute(window.location.pathname, '/brands') ? 'active' : ''} href="/brands">BRANDS</a>
      </nav>
      <form className="header-search" action="/search"><Search/><input name="q" type="search" placeholder="Search for cars, brands, models..."/></form>
      <div className="header-actions"><a href="/wishlist" aria-label="Wishlist"><Heart/></a><a href="/cart" aria-label="Shopping cart"><ShoppingCart/><span className={`cart-count ${cartBump ? 'is-bumping' : ''}`}>{cartCount}</span></a><a className="login-link" href="/login"><UserRound/><span>Login</span></a></div>
      <button ref={menuTriggerRef} className="mobile-menu" type="button" onClick={menuOpen ? closeOverlays : openMenu} aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} aria-controls="mobile-navigation-drawer">{menuOpen ? <X size={23}/> : <Menu size={23}/>}</button>
    </header>
    {overlayOpen && createPortal(
      <div className="mobile-overlay-root">
        <button className="mobile-overlay-backdrop" type="button" aria-label="Close overlay" onClick={closeOverlays}/>
        {searchOpen && <div ref={searchPanelRef} className="mobile-search-panel" id="mobile-search-panel" role="dialog" aria-modal="true" aria-label="Search the store">
          <form action="/search"><Search size={19}/><input ref={searchInputRef} name="q" type="search" placeholder="Search cars, brands and models..." autoComplete="off"/></form>
        </div>}
        {menuOpen && <aside ref={drawerRef} className="mobile-drawer" id="mobile-navigation-drawer" role="dialog" aria-modal="true" aria-label="Mobile navigation">
          <p className="mobile-drawer__eyebrow">EXPLORE THE PITSHOP</p>
          <nav className="mobile-drawer__links" aria-label="Mobile navigation links">
            {navigation.map(item => <a key={item.href} href={item.href} aria-current={isCurrentRoute(window.location.pathname, item.href) ? 'page' : undefined} onClick={closeOverlays}>{item.label}</a>)}
            <a href="/wishlist" onClick={closeOverlays}>WISHLIST</a>
            <a href="/cart" onClick={closeOverlays}>SHOPPING CART</a>
            <a href="/login" onClick={closeOverlays}>LOGIN</a>
          </nav>
        </aside>}
      </div>,
      document.body
    )}
  </>
}
