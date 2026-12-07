import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, Check, Copy } from 'lucide-react'
import { useOffer } from '../hooks/useOffer'

function useCountdown(endsAt: string | null) {
  const end = useMemo(() => endsAt ? new Date(endsAt).getTime() : null, [endsAt])
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    if (!end || end <= Date.now()) return
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [end])
  if (!end || !Number.isFinite(end)) return null
  const remaining = Math.floor(Math.max(0, end - now) / 1000)
  if (remaining <= 0) return null
  const days = Math.floor(remaining / 86400)
  const hours = Math.floor(remaining % 86400 / 3600)
  const minutes = Math.floor(remaining % 3600 / 60)
  const seconds = remaining % 60
  return { days, hours, minutes, seconds, text: days ? 'Ends in ' + days + ' days' : 'Ends in ' + hours + ' hours' }
}

export function OfferBanner() {
  const offer = useOffer()
  const timer = useCountdown(offer.endsAt)
  const bannerRef = useRef<HTMLElement>(null)
  const [entered, setEntered] = useState(false)
  const targetDiscount = Number.parseInt(offer.discountText, 10) || 0
  const [discountValue, setDiscountValue] = useState(0)
  const [copied, setCopied] = useState(false)
  const [toast, setToast] = useState(false)
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduced(media.matches)
    const update = () => setReduced(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!bannerRef.current || entered) return
    if (reduced) { setEntered(true); return }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        setEntered(true)
        observer.disconnect()
      }
    }, { threshold: 0.2 })
    observer.observe(bannerRef.current)
    return () => observer.disconnect()
  }, [entered, reduced])

  useEffect(() => {
    if (!entered) return
    if (reduced) { setDiscountValue(targetDiscount); return }
    setDiscountValue(0)
    const started = Date.now()
    const id = window.setInterval(() => {
      const progress = Math.min(1, (Date.now() - started) / 620)
      setDiscountValue(Math.round(targetDiscount * progress))
      if (progress >= 1) window.clearInterval(id)
    }, 24)
    return () => window.clearInterval(id)
  }, [entered, reduced, targetDiscount])

  useEffect(() => {
    if (!toast) return
    const id = window.setTimeout(() => setToast(false), 2600)
    return () => window.clearTimeout(id)
  }, [toast])

  async function copyCode() {
    if (!offer.code) return
    try {
      await navigator.clipboard.writeText(offer.code)
      setCopied(true)
      setToast(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      setToast(false)
    }
  }

  if (!offer.isActive || (offer.endsAt && !timer)) return null

  return <section ref={bannerRef} className={'offer-banner pitlane-offer ' + (entered ? 'is-entered ' : '') + (reduced ? 'is-reduced-motion' : '')} aria-labelledby="pitlane-offer-title">
    <div className="pitlane-checker" aria-hidden="true" />
    <div className="pitlane-stripe" aria-hidden="true" />
    <div className="pitlane-lights" aria-hidden="true">{Array.from({ length: 5 }, (_, index) => <span key={index} />)}</div>
    <div className="pitlane-copy">
      <span className="pitlane-eyebrow">LIMITED TIME OFFER</span>
      <h2 id="pitlane-offer-title"><span className="pitlane-up-to">{offer.title}</span> <strong><span className="pitlane-discount">{discountValue}%</span> OFF</strong></h2>
      <p>{offer.subtitle}</p>
      {timer && <div className="pitlane-countdown" role="timer" aria-label={timer.text}>
        <span className="pitlane-countdown-label">OFFER ENDS IN</span>
        <div className="pitlane-time-tiles">
          {([['DAYS', timer.days], ['HRS', timer.hours], ['MIN', timer.minutes], ['SEC', timer.seconds]] as const).map(([label, value]) => <div className="pitlane-time-tile" key={label}><b key={value}>{String(value).padStart(2, '0')}</b><small>{label}</small></div>)}
        </div>
        <span className="pitlane-countdown-fallback">{timer.text}</span>
      </div>}
    </div>
    <div className="pitlane-visual" aria-hidden="true">
      <span className="pitlane-ghost">PIT LANE</span>
      {offer.imageUrl && <img className="pitlane-car" src={offer.imageUrl} alt="" loading="lazy" />}
      <span className="pitlane-under-glow" />
    </div>
    <div className="pitlane-actions">
      {offer.code && <button className={'pitlane-code ' + (copied ? 'is-copied' : '')} type="button" onClick={copyCode} aria-live="polite" aria-label={copied ? 'Promo code copied' : 'Copy promo code ' + offer.code}>
        <span><small>PROMO CODE</small><b>{offer.code}</b></span>
        {copied ? <><Check size={16} /><span className="pitlane-copied-label">Copied</span></> : <Copy size={16} />}
      </button>}
      <a className="button button-primary pitlane-cta" href={offer.ctaHref}>{offer.ctaLabel}<ArrowRight size={16} /></a>
    </div>
    {toast && <div className="auth-toast auth-toast-success pitlane-toast" role="status" aria-live="polite"><Check size={18} /><span>Promo code copied to clipboard.</span></div>}
  </section>
}
