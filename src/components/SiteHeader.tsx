import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Heart, Search, ShoppingCart, UserRound, X } from 'lucide-react'
import { getCartCount } from '../lib/storefront'

const navigation = [
  { label: 'HOME', href: '/' },
  { label: 'DIE-CAST', href: '/category/die-cast' },
  { label: 'RC CARS', href: '/category/rc-cars' },
  { label: 'BRANDS', href: '/brands' },
]

const popularSearches = ['Die-cast', 'RC cars', '1:64', '1:18']

function isCurrentRoute(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`)
}

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [cartCount, setCartCount] = useState(getCartCount)
  const [cartBump, setCartBump] = useState(false)

  const searchInputRef = useRef<HTMLInputElement>(null)
  const drawerRef = useRef<HTMLElement>(null)
  const searchPanelRef = useRef<HTMLDivElement>(null)
  const activePanelRef = useRef<HTMLElement | HTMLDivElement | null>(null)
  const searchTriggerRef = useRef<HTMLButtonElement>(null)
  const menuTriggerRef = useRef<HTMLButtonElement>(null)
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null)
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

  // Lock the page only for the lifetime of the overlay. The header remains interactive.
  useEffect(() => {
    if (!overlayOpen) return

    const main = document.querySelector<HTMLElement>('.app-shell > main')
    const footer = document.querySelector<HTMLElement>('.app-shell > .site-footer')
    const previousMainInert = main?.inert ?? false
    const previousFooterInert = footer?.inert ?? false
    const previousOverflow = document.body.style.overflow

    if (main) main.inert = true
    if (footer) footer.inert = true
    document.body.style.overflow = 'hidden'

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeOverlays()
        return
      }

      if (event.key !== 'Tab') return
      const activePanel = activePanelRef.current
      if (!activePanel) return

      const focusable = Array.from(
        activePanel.querySelectorAll<HTMLElement>(
          'a[href],button:not([disabled]),input:not([disabled]),[tabindex]:not([tabindex="-1"])'
        )
      )
      if (!focusable.length) {
        event.preventDefault()
        return
      }

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      if (main) main.inert = previousMainInert
      if (footer) footer.inert = previousFooterInert
      lastTriggerRef.current?.focus()
    }
  }, [overlayOpen])

  // Switching overlays updates focus without running the page-lock cleanup.
  useEffect(() => {
    const activePanel = menuOpen ? drawerRef.current : searchOpen ? searchPanelRef.current : null
    activePanelRef.current = activePanel
    if (menuOpen) drawerRef.current?.querySelector<HTMLElement>('.mobile-panel-close')?.focus()
    else if (searchOpen) searchInputRef.current?.focus()
  }, [menuOpen, searchOpen])

  function openSearch() {
    lastTriggerRef.current = searchTriggerRef.current
    setMenuOpen(false)
    setSearchOpen(true)
  }

  function openMenu() {
    lastTriggerRef.current = menuTriggerRef.current
    setSearchOpen(false)
    setMenuOpen(true)
  }

  function closeOverlays() {
    setMenuOpen(false)
    setSearchOpen(false)
  }

  function submitPopularSearch(term: string) {
    window.location.assign(`/search?q=${encodeURIComponent(term)}`)
  }

  return <>
    <header className="site-header">
      <a href="/" className="brand-lockup" aria-label="The Toy Pitshop home">
        <img className="brand-logo-image" src="/assets/login%20page%20logo.webp" alt="The Toy Pitshop — Collect the Thrill" />
      </a>

      <button ref={searchTriggerRef} className="mobile-search-toggle" type="button" onClick={openSearch} aria-label="Open search" aria-expanded={searchOpen} aria-controls="mobile-search-panel">
        <Search size={21}/>
      </button>

      <nav className="main-nav" aria-label="Main navigation">
        <a className="active" href="/">HOME</a><a href="/category/die-cast">DIE-CAST</a><a href="/category/rc-cars">RC CARS</a><a href="/brands">BRANDS</a>
      </nav>

      <form className="header-search" action="/search">
        <Search/><input name="q" type="search" placeholder="Search for cars, brands, models..."/>
      </form>

      <div className="header-actions">
        <a href="/wishlist" aria-label="Wishlist"><Heart/></a>
        <a href="/cart" aria-label="Shopping cart"><ShoppingCart/><span className={`cart-count ${cartBump ? 'is-bumping' : ''}`}>{cartCount}</span></a>
        <a className="login-link" href="/login"><UserRound/><span>Login</span></a>
      </div>

      <button ref={menuTriggerRef} className="mobile-menu" type="button" onClick={menuOpen ? closeOverlays : openMenu} aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} aria-controls="mobile-navigation-drawer">
        <svg className="mobile-menu-icon" viewBox="0 0 24 24" aria-hidden="true">
          <line className="mobile-menu-line mobile-menu-line--top" x1="1" y1="5" x2="23" y2="5"/>
          <line className="mobile-menu-line mobile-menu-line--middle" x1="4" y1="12" x2="20" y2="12"/>
          <line className="mobile-menu-line mobile-menu-line--bottom" x1="1" y1="19" x2="23" y2="19"/>
        </svg>
      </button>
    </header>

    {overlayOpen && createPortal(
      <div className="mobile-overlay-root">
        <button className="mobile-overlay-backdrop" type="button" aria-label="Close overlay" onClick={closeOverlays}/>

        {searchOpen && <div ref={searchPanelRef} className="mobile-search-panel" id="mobile-search-panel" role="dialog" aria-modal="true" aria-label="Search the store">
          <div className="mobile-panel-heading">
            <span>SEARCH THE PITSHOP</span>
            <button className="mobile-panel-close" type="button" onClick={closeOverlays} aria-label="Cancel search">Cancel</button>
          </div>
          <form action="/search" method="get">
            <Search size={19}/>
            <input ref={searchInputRef} name="q" type="search" value={searchQuery} onChange={event => setSearchQuery(event.target.value)} placeholder="Search cars, brands and models..." autoComplete="off"/>
            {searchQuery && <button className="mobile-search-clear" type="button" onClick={() => { setSearchQuery(''); searchInputRef.current?.focus() }} aria-label="Clear search"><X size={17}/></button>}
            <button className="mobile-search-submit" type="submit">Search</button>
          </form>
          <div className="mobile-popular-searches">
            <span>POPULAR SEARCHES</span>
            <div>{popularSearches.map(term => <button key={term} type="button" onClick={() => submitPopularSearch(term)}>{term}</button>)}</div>
          </div>
        </div>}

        {menuOpen && <aside ref={drawerRef} className="mobile-drawer" id="mobile-navigation-drawer" role="dialog" aria-modal="true" aria-label="Mobile navigation">
          <div className="mobile-panel-heading">
            <p className="mobile-drawer__eyebrow">EXPLORE THE PITSHOP</p>
            <button className="mobile-panel-close" type="button" onClick={closeOverlays} aria-label="Close menu"><X size={19}/> Close</button>
          </div>
          <nav className="mobile-drawer__links" aria-label="Mobile navigation links">
            {navigation.map(item => <a key={item.href} href={item.href} aria-current={isCurrentRoute(window.location.pathname, item.href) ? 'page' : undefined} onClick={closeOverlays}>{item.label}</a>)}
            <a href="/wishlist" onClick={closeOverlays}>WISHLIST</a>
            <a href="/cart" onClick={closeOverlays}>SHOPPING CART <span className="mobile-drawer__cart-count">{cartCount}</span></a>
            <a href="/login" onClick={closeOverlays}>LOGIN</a>
            <a href="mailto:hello@thetoypitshop.com" onClick={closeOverlays}>CONTACT US</a>
          </nav>
        </aside>}
      </div>,
      document.body
    )}
  </>
}
