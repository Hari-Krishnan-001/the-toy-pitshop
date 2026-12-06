import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { mapFeaturedProduct } from '../data/featuredProducts'
import { newArrivalSamples } from '../data/newArrivals'
import type { Product } from '../types/store'
import { FeaturedProductCard } from './FeaturedProducts'
import './new-arrivals.css'

function daysSince(date?: string) {
  if (!date) return Number.POSITIVE_INFINITY
  const timestamp = new Date(date).getTime()
  if (!Number.isFinite(timestamp)) return Number.POSITIVE_INFINITY
  return Math.max(0, Math.floor((Date.now() - timestamp) / 86_400_000))
}

function arrivalLabel(days: number) {
  if (days <= 1) return 'JUST LANDED'
  return `ADDED ${days} DAYS AGO`
}

function ArrivalSkeleton() {
  return <li className="new-arrivals__slide"><div className="featured-skeleton" aria-hidden="true"><div className="featured-skeleton__image" /><div className="featured-skeleton__line" /><div className="featured-skeleton__line featured-skeleton__line--short" /><div className="featured-skeleton__price" /></div></li>
}

export function NewArrivals({ products, loading, error, demoMode }: {
  products: Product[]
  loading: boolean
  error: string | null
  demoMode: boolean
}) {
  const sectionRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLUListElement>(null)
  const dragRef = useRef({ active: false, startX: 0, scrollLeft: 0, moved: false })
  const toastTimer = useRef<number | undefined>(undefined)
  const [visible, setVisible] = useState(false)
  const [progress, setProgress] = useState(0)
  const [activeIndex, setActiveIndex] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [toast, setToast] = useState('')

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    if (!('IntersectionObserver' in window)) { setVisible(true); return }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); observer.disconnect() }
    }, { threshold: 0.12 })
    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  useEffect(() => () => window.clearTimeout(toastTimer.current), [])

  const catalogue = useMemo(() => {
    const source = products.length ? products : demoMode ? newArrivalSamples : []
    return [...source]
      .filter(product => product.category?.slug === 'die-cast' || product.category?.slug === 'rc-cars')
      .sort((a, b) => new Date(b.created_at ?? 0).getTime() - new Date(a.created_at ?? 0).getTime())
      .slice(0, 8)
      .map(product => {
        const days = daysSince(product.created_at)
        const mapped = mapFeaturedProduct(product)
        const fresh = days <= 30
        return {
          product: { ...mapped, badge: fresh ? 'NEW' as const : mapped.badge === 'NEW' ? null : mapped.badge },
          days,
          label: arrivalLabel(days),
        }
      })
  }, [products, demoMode])

  const updateScrollState = useCallback(() => {
    const track = trackRef.current
    if (!track) return
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth)
    setProgress(maxScroll ? track.scrollLeft / maxScroll : 0)
    const center = track.scrollLeft + track.clientWidth / 2
    const slides = Array.from(track.children) as HTMLElement[]
    let closest = 0
    let distance = Number.POSITIVE_INFINITY
    slides.forEach((slide, index) => {
      const slideCenter = slide.offsetLeft + slide.offsetWidth / 2
      const nextDistance = Math.abs(center - slideCenter)
      if (nextDistance < distance) { distance = nextDistance; closest = index }
    })
    setActiveIndex(closest)
  }, [])

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    updateScrollState()
    track.addEventListener('scroll', updateScrollState, { passive: true })
    const resize = new ResizeObserver(updateScrollState)
    resize.observe(track)
    return () => { track.removeEventListener('scroll', updateScrollState); resize.disconnect() }
  }, [updateScrollState, catalogue.length])

  function scrollOne(direction: -1 | 1) {
    const track = trackRef.current
    const first = track?.querySelector<HTMLElement>('.new-arrivals__slide')
    if (!track || !first) return
    const gap = Number.parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap || '0') || 0
    track.scrollBy({ left: direction * (first.offsetWidth + gap), behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLUListElement>) {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault()
      scrollOne(event.key === 'ArrowRight' ? 1 : -1)
    }
  }

  function handlePointerDown(event: React.PointerEvent<HTMLUListElement>) {
    if (event.pointerType !== 'mouse' || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    if ((event.target as HTMLElement).closest('button')) return
    const track = trackRef.current
    if (!track) return
    dragRef.current = { active: true, startX: event.clientX, scrollLeft: track.scrollLeft, moved: false }
    setDragging(true)
    track.setPointerCapture(event.pointerId)
  }

  function handlePointerMove(event: React.PointerEvent<HTMLUListElement>) {
    if (!dragRef.current.active || !trackRef.current) return
    const delta = event.clientX - dragRef.current.startX
    if (Math.abs(delta) > 4) dragRef.current.moved = true
    trackRef.current.scrollLeft = dragRef.current.scrollLeft - delta
  }

  function stopDragging() {
    dragRef.current.active = false
    setDragging(false)
  }

  function showToast() {
    setToast('Added to cart')
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(''), 2400)
  }

  const canPrevious = progress > 0.005
  const canNext = progress < 0.995

  return (
    <section ref={sectionRef} className={`home-section new-arrivals ${visible ? 'is-visible' : ''}`} aria-labelledby="new-arrivals-title">
      <div className="new-arrivals__heading">
        <h2 id="new-arrivals-title"><span className="new-arrivals__slash" aria-hidden="true" />NEW ARRIVALS</h2>
        <div className="new-arrivals__heading-actions">
          <a className="featured-products__view-all" href="/shop?filter=new">VIEW ALL <ArrowUpRight size={15} /></a>
          <div className="new-arrivals__arrows">
            <button type="button" onClick={() => scrollOne(-1)} disabled={!canPrevious} aria-label="Previous new arrivals"><ArrowLeft size={17}/></button>
            <button type="button" onClick={() => scrollOne(1)} disabled={!canNext} aria-label="Next new arrivals"><ArrowRight size={17}/></button>
          </div>
        </div>
      </div>

      {error ? (
        <div className="featured-products__error-state" role="status">Some catalogue details are temporarily unavailable.</div>
      ) : loading ? (
        <ul className="new-arrivals__track" aria-label="Loading new arrivals">{Array.from({ length: 5 }, (_, index) => <ArrivalSkeleton key={index}/>)}</ul>
      ) : catalogue.length ? (
        <ul
          ref={trackRef}
          className={`new-arrivals__track ${dragging ? 'is-dragging' : ''}`}
          role="region"
          aria-label="New arrivals carousel"
          tabIndex={0}
          onKeyDown={handleKeyDown}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={stopDragging}
          onPointerCancel={stopDragging}
          onLostPointerCapture={stopDragging}
          onClickCapture={event => { if (dragRef.current.moved) { event.preventDefault(); event.stopPropagation(); dragRef.current.moved = false } }}
        >
          {catalogue.map(({ product, days, label }, index) => (
            <li className={`new-arrivals__slide ${activeIndex === index ? 'is-centered' : ''}`} key={product.id}>
              <FeaturedProductCard
                product={product}
                index={index}
                revealed={visible}
                onAdded={showToast}
                arrivalMeta={{ index: index + 1, label }}
                tiltMaxDegrees={2.5}
              />
            </li>
          ))}
        </ul>
      ) : (
        <div className="empty-state featured-products__empty">
          <span className="empty-icon" aria-hidden="true">✳</span>
          <p>New arrivals will appear here.</p>
          <small>New additions will appear here when published.</small>
        </div>
      )}

      <div className="new-arrivals__progress" aria-hidden="true"><span style={{ transform: `scaleX(${progress})` }}/></div>
      <div className={`featured-products__toast ${toast ? 'is-visible' : ''}`} role="status" aria-live="polite">{toast || 'Added to cart'}</div>
    </section>
  )
}
