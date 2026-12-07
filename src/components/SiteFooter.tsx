import { useEffect, useRef, useState } from 'react'
import { ArrowUp, ArrowUpRight, ChevronDown, Facebook, Instagram, Mail, Youtube } from 'lucide-react'
import './site-footer.css'

type FooterLink = { label: string; href: string; enabled: boolean; section: 'shop' | 'support' | 'legal' }

// Only routes implemented by src/main.tsx are enabled.
// Flip enabled to true when the corresponding page is registered.
const footerLinks: FooterLink[] = [
  { label: 'Home', href: '/', enabled: true, section: 'shop' },
  { label: 'Featured Products', href: '/featured', enabled: true, section: 'shop' },
  { label: 'New Arrivals', href: '/new-arrivals', enabled: false, section: 'shop' },
  { label: 'Die-Cast', href: '/category/die-cast', enabled: false, section: 'shop' },
  { label: 'RC Cars', href: '/category/rc-cars', enabled: false, section: 'shop' },
  { label: 'Brands', href: '/brands', enabled: false, section: 'shop' },
  { label: 'Contact us', href: '/contact', enabled: false, section: 'support' },
  { label: 'Shipping and delivery', href: '/shipping', enabled: false, section: 'support' },
  { label: 'Returns', href: '/returns', enabled: false, section: 'support' },
  { label: 'FAQ', href: '/faq', enabled: false, section: 'support' },
  { label: 'Track order', href: '/track-order', enabled: false, section: 'support' },
  { label: 'Privacy', href: '/privacy', enabled: false, section: 'legal' },
  { label: 'Terms', href: '/terms', enabled: false, section: 'legal' },
]

const footerSections = [
  { key: 'shop', title: 'SHOP', links: footerLinks.filter(link => link.section === 'shop') },
  { key: 'support', title: 'SUPPORT', links: footerLinks.filter(link => link.section === 'support') },
]
const legalFooterLinks = footerLinks.filter(link => link.section === 'legal' && link.enabled)

// Add only verified social profile URLs. Empty by default, so no icons render.
const socialLinks: { label: string; href: string; icon: 'instagram' | 'facebook' | 'youtube' }[] = []

function FooterLinkList({ links, label }: { links: FooterLink[]; label: string }) {
  return <nav aria-label={label}><ul className="site-footer__link-list">
    {links.filter(link => link.enabled).map(link => (
      <li key={link.href}><a href={link.href}>{link.label}<ArrowUpRight size={13} aria-hidden="true" /></a></li>
    ))}
  </ul></nav>
}

export function SiteFooter() {
  const footerRef = useRef<HTMLElement>(null)
  const [revealed, setRevealed] = useState(false)
  const [mobile, setMobile] = useState(false)
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({ shop: false, support: false })
  const [scrollProgress, setScrollProgress] = useState(0)
  const [showBackToTop, setShowBackToTop] = useState(false)
  const [footerInView, setFooterInView] = useState(false)

  useEffect(() => {
    const footer = footerRef.current
    if (!footer) return
    if (!('IntersectionObserver' in window)) {
      setRevealed(true)
      setFooterInView(true)
      return
    }
    const revealObserver = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setRevealed(true)
        revealObserver.disconnect()
      }
    }, { threshold: 0.08 })
    const visibilityObserver = new IntersectionObserver(([entry]) => setFooterInView(entry.isIntersecting), { threshold: 0.01 })
    revealObserver.observe(footer)
    visibilityObserver.observe(footer)
    return () => { revealObserver.disconnect(); visibilityObserver.disconnect() }
  }, [])

  useEffect(() => {
    const media = window.matchMedia('(max-width: 760px)')
    const update = () => setMobile(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    let frame = 0
    const update = () => {
      if (frame) return
      frame = window.requestAnimationFrame(() => {
        frame = 0
        const root = document.documentElement
        const maxScroll = Math.max(1, root.scrollHeight - window.innerHeight)
        setScrollProgress(Math.min(1, Math.max(0, window.scrollY / maxScroll)))
        setShowBackToTop(window.scrollY > 600 && !footerInView)
      })
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [footerInView])

  function toggleSection(key: string) {
    setOpenSections(current => ({ ...current, [key]: !current[key] }))
  }

  function backToTop() {
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    })
  }

  return (
    <>
      <footer className={`site-footer site-footer--pitstop ${revealed ? 'is-revealed' : ''}`} ref={footerRef}>
        <div className="site-footer__race-line" aria-hidden="true">
          <span className="site-footer__race-track" />
          <svg className="site-footer__race-car" viewBox="0 0 64 28">
            <path d="M5 17h5l6-8c1-2 3-3 5-3h18c3 0 5 1 7 3l7 8h5c2 0 3 2 3 4v2H3v-2c0-2 1-4 2-4Z" fill="currentColor" />
            <path d="m19 8-5 7h16V8H19Zm14 0v7h15l-6-6c-1-1-3-1-5-1h-4Z" fill="#111" />
            <circle cx="16" cy="23" r="4" fill="#090909" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="48" cy="23" r="4" fill="#090909" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </div>

        <div className="site-footer__grid">
          <section className="site-footer__column site-footer__brand">
            <a href="/" className="site-footer__logo" aria-label="The Toy Pitshop home">
              <img src="/assets/login%20page%20logo.webp" alt="The Toy Pitshop" />
            </a>
            <p className="site-footer__tagline">COLLECT THE THRILL.</p>
            <p className="site-footer__blurb">A pit stop for collectors who love the detail, design and thrill of every ride.</p>
            {socialLinks.length > 0 && <nav className="site-footer__socials" aria-label="Social media">
              {socialLinks.map(social => <a key={social.href} href={social.href} target="_blank" rel="noreferrer" aria-label={social.label}>{social.icon === 'instagram' ? <Instagram size={17} /> : social.icon === 'facebook' ? <Facebook size={17} /> : <Youtube size={17} />}</a>)}
            </nav>}
          </section>

          {footerSections.map(section => {
            const expanded = mobile ? Boolean(openSections[section.key]) : true
            return <section className="site-footer__column site-footer__nav-column" key={section.key}>
              <h3>
                {mobile
                  ? <button type="button" aria-expanded={expanded} aria-controls={`site-footer-${section.key}`} onClick={() => toggleSection(section.key)}>
                      {section.title}<ChevronDown size={15} aria-hidden="true" />
                    </button>
                  : section.title}
              </h3>
              <div id={`site-footer-${section.key}`} hidden={mobile && !expanded}>
                {section.links.some(link => link.enabled) && <FooterLinkList links={section.links} label={section.title + ' links'} />}
                {section.key === 'support' && !section.links.some(link => link.enabled) && <p className="site-footer__coming-soon">Support pages coming soon.</p>}
              </div>
            </section>
          })}

          <section className="site-footer__column site-footer__contact">
            <h3>CONTACT</h3>
            <a className="site-footer__email" href="mailto:hello@thetoypitshop.com"><Mail size={16} />hello@thetoypitshop.com</a>
            <p>Questions about your next favourite model? Drop us a line.</p>
          </section>
        </div>

        <div className="site-footer__manifesto">
          <span className="site-footer__manifesto-label">THE TOY PITSHOP / BUILT FOR THE GRID</span>
          <div className="site-footer__manifesto-row">
            <h2 data-text="THE PASSION NEVER PARKS.">THE PASSION NEVER PARKS.</h2>
            <a className="site-footer__talk" href="mailto:hello@thetoypitshop.com">LET'S TALK <ArrowUpRight size={19} /></a>
          </div>
        </div>

        <div className="site-footer__bottom">
          <span>© {new Date().getFullYear()} THE TOY PITSHOP</span>
          <span>BUILT FOR COLLECTORS. DRIVEN BY PASSION.</span>
          {legalFooterLinks.length > 0 && <nav aria-label="Legal links">{legalFooterLinks.map(link => <a key={link.href} href={link.href}>{link.label.toUpperCase()}</a>)}</nav>}
        </div>
      </footer>

      <button className={`site-footer__back-top ${showBackToTop ? 'is-visible' : ''}`} type="button" onClick={backToTop} aria-label="Back to top" tabIndex={showBackToTop ? 0 : -1}>
        <svg viewBox="0 0 44 44" aria-hidden="true">
          <circle className="site-footer__progress-track" cx="22" cy="22" r="19" />
          <circle className="site-footer__progress-value" cx="22" cy="22" r="19" style={{ strokeDashoffset: 119.38 * (1 - scrollProgress) }} />
        </svg>
        <ArrowUp size={17} aria-hidden="true" />
      </button>
    </>
  )
}
