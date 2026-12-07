import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowUpRight, Check, Heart, ShoppingBag, Star } from 'lucide-react'
import { featuredProductSamples, mapFeaturedProduct, type FeaturedProduct } from '../data/featuredProducts'
import { addToCart, readWishlist, toggleWishlist } from '../lib/storefront'
import type { Product } from '../types/store'
import './featured-products.css'

type Filter = 'ALL' | 'DIE-CAST' | 'RC' | 'NEW'
const MAX_TILT_DEGREES = 6
const filters: Filter[] = ['ALL', 'DIE-CAST', 'RC', 'NEW']

function formatPrice(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount)
  } catch {
    return `₹${amount.toLocaleString('en-IN')}`
  }
}

function useSectionReveal() {
  const sectionRef = useRef<HTMLElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    if (!('IntersectionObserver' in window)) {
      setVisible(true)
      return
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true)
        observer.disconnect()
      }
    }, { threshold: 0.12 })
    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  return { sectionRef, visible }
}

export function FeaturedProductCard({ product, index, revealed, onAdded, arrivalMeta, tiltMaxDegrees = MAX_TILT_DEGREES }: {
  product: FeaturedProduct
  index: number
  revealed: boolean
  onAdded: () => void
  arrivalMeta?: { index: number; label: string }
  tiltMaxDegrees?: number
}) {
  const cardRef = useRef<HTMLElement>(null)
  const [wishlisted, setWishlisted] = useState(() => readWishlist().includes(product.id))
  const [added, setAdded] = useState(false)

  function handlePointerMove(event: React.PointerEvent<HTMLElement>) {
    if (event.pointerType !== 'mouse' || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const rect = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width
    const y = (event.clientY - rect.top) / rect.height
    const tiltX = (0.5 - y) * tiltMaxDegrees * 2
    const tiltY = (x - 0.5) * tiltMaxDegrees * 2
    event.currentTarget.style.setProperty('--tilt-x', `${tiltX}deg`)
    event.currentTarget.style.setProperty('--tilt-y', `${tiltY}deg`)
    event.currentTarget.style.setProperty('--spot-x', `${x * 100}%`)
    event.currentTarget.style.setProperty('--spot-y', `${y * 100}%`)
    event.currentTarget.style.setProperty('--image-x', `${(x - 0.5) * -7}px`)
    event.currentTarget.style.setProperty('--image-y', `${(y - 0.5) * -7}px`)
  }

  function resetPointer() {
    const card = cardRef.current
    if (!card) return
    card.style.setProperty('--tilt-x', '0deg')
    card.style.setProperty('--tilt-y', '0deg')
    card.style.setProperty('--spot-x', '50%')
    card.style.setProperty('--spot-y', '50%')
    card.style.setProperty('--image-x', '0px')
    card.style.setProperty('--image-y', '0px')
  }

  function flyToCart(event: React.MouseEvent<HTMLButtonElement>) {
    const cart = document.querySelector('.header-actions a[href="/cart"]')
    if (!cart) return
    const start = event.currentTarget.getBoundingClientRect()
    const end = cart.getBoundingClientRect()
    const dot = document.createElement('span')
    dot.className = 'featured-cart-flight'
    dot.style.left = `${start.left + start.width / 2}px`
    dot.style.top = `${start.top + start.height / 2}px`
    dot.style.setProperty('--flight-x', `${end.left + end.width / 2 - start.left - start.width / 2}px`)
    dot.style.setProperty('--flight-y', `${end.top + end.height / 2 - start.top - start.height / 2}px`)
    document.body.appendChild(dot)
    requestAnimationFrame(() => dot.classList.add('is-flying'))
    window.setTimeout(() => dot.remove(), 620)
  }

  function handleAdd(event: React.MouseEvent<HTMLButtonElement>) {
    if (!product.inStock) return
    try {
      addToCart(product.id)
      setAdded(true)
      onAdded()
      flyToCart(event)
      window.setTimeout(() => setAdded(false), 1500)
    } catch (error) {
      console.error('[Toy Pitshop] Could not add product to cart:', error)
    }
  }

  function handleWishlist() {
    setWishlisted(toggleWishlist(product.id))
  }

  return (
    <article
      ref={cardRef}
      className={`featured-card ${revealed ? 'is-revealed' : ''}`}
      style={{ '--card-index': index } as React.CSSProperties}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
    >
      <a className="featured-card__whole-link" href={`/products/${product.slug}`} aria-label={`View ${product.name}`} />
      <div className="featured-card__media">
        {product.image ? (
          <>
            <img className="featured-card__image featured-card__image--primary" src={product.image} alt={product.name} loading="lazy" decoding="async" />
            {product.hoverImage && <img className="featured-card__image featured-card__image--secondary" src={product.hoverImage} alt="" loading="lazy" decoding="async" />}
          </>
        ) : (
          <div className="featured-card__placeholder"><span>THE TOY PITSHOP</span><b>{product.category}</b></div>
        )}
        {arrivalMeta && <span className="new-arrivals__race-number" aria-hidden="true">{String(arrivalMeta.index).padStart(2, '0')}</span>}
        {product.badge && <span className={`featured-card__badge featured-card__badge--${product.badge.toLowerCase().replaceAll(' ', '-')}`}>{product.badge === 'SALE' && product.discountPercent ? `SALE ${product.discountPercent}% OFF` : product.badge}</span>}
        <button className={`featured-card__wishlist ${wishlisted ? 'is-active' : ''}`} type="button" onClick={handleWishlist} aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`} aria-pressed={wishlisted}>
          <Heart size={17} fill={wishlisted ? 'currentColor' : 'none'} />
        </button>
        <div className="featured-card__image-cta">
          <button type="button" onClick={handleAdd} disabled={!product.inStock} aria-label={product.inStock ? `Add ${product.name} to cart` : `${product.name} is out of stock`}>
            {added ? <Check size={15} /> : <ShoppingBag size={15} />}
            <span>{!product.inStock ? 'OUT OF STOCK' : added ? 'ADDED TO CART' : 'ADD TO CART'}</span>
          </button>
        </div>
      </div>
      <div className="featured-card__content">
        {arrivalMeta && <div className="new-arrivals__age">{arrivalMeta.label}</div>}
        <div className="featured-card__eyebrow"><span>{product.category}</span><span>{product.brand}</span></div>
        <h3><a href={`/products/${product.slug}`}>{product.name}</a></h3>
        <div className="featured-card__details">
          {product.scale && <span className="featured-card__scale">{product.scale}</span>}
          {product.rating !== null && <span className="featured-card__rating"><Star size={12} fill="currentColor" />{product.rating.toFixed(1)}</span>}
        </div>
        <div className="featured-card__price-row">
          <div className="featured-card__price"><strong>{formatPrice(product.price, product.currency)}</strong>{product.oldPrice !== null && <del>{formatPrice(product.oldPrice, product.currency)}</del>}</div>
          {!product.inStock && <span className="featured-card__stock">SOLD OUT</span>}
        </div>
        <button className="featured-card__mobile-add" type="button" onClick={handleAdd} disabled={!product.inStock}>
          {added ? <Check size={15} /> : <ShoppingBag size={15} />}
          {product.inStock ? (added ? 'ADDED TO CART' : 'ADD TO CART') : 'OUT OF STOCK'}
        </button>
      </div>
    </article>
  )
}

function SkeletonCard() {
  return <div className="featured-skeleton" aria-hidden="true"><div className="featured-skeleton__image" /><div className="featured-skeleton__line" /><div className="featured-skeleton__line featured-skeleton__line--short" /><div className="featured-skeleton__price" /></div>
}

export function FeaturedProducts({ products, loading, error, demoMode }: {
  products: Product[]
  loading: boolean
  error: string | null
  demoMode: boolean
}) {
  const { sectionRef, visible } = useSectionReveal()
  const [activeFilter, setActiveFilter] = useState<Filter>('ALL')
  const [toast, setToast] = useState('')
  const [filtering, setFiltering] = useState(false)
  const [displayed, setDisplayed] = useState<FeaturedProduct[]>([])
  const toastTimer = useRef<number | undefined>(undefined)

  const catalogue = useMemo(() => {
    if (products.length) {
      return products
        .filter(product => product.is_featured && (product.category?.slug === 'die-cast' || product.category?.slug === 'rc-cars'))
        .slice(0, 8)
        .map(mapFeaturedProduct)
    }
    return demoMode ? featuredProductSamples : []
  }, [products, demoMode])

  const filteredProducts = useMemo(() => catalogue.filter(product => {
    if (activeFilter === 'ALL') return true
    if (activeFilter === 'DIE-CAST') return product.category === 'DIE-CAST'
    if (activeFilter === 'RC') return product.category === 'RC'
    return product.isNew
  }), [catalogue, activeFilter])

  useEffect(() => {
    setDisplayed(filteredProducts)
  }, [catalogue])

  useEffect(() => {
    setFiltering(true)
    const timer = window.setTimeout(() => {
      setDisplayed(filteredProducts)
      requestAnimationFrame(() => setFiltering(false))
    }, 130)
    return () => window.clearTimeout(timer)
  }, [activeFilter])

  useEffect(() => () => window.clearTimeout(toastTimer.current), [])

  function showToast() {
    setToast('Added to cart')
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(''), 2400)
  }

  function selectFilter(filter: Filter) {
    if (filter === activeFilter) return
    setFiltering(true)
    setActiveFilter(filter)
  }

  return (
    <section ref={sectionRef} className={`home-section home-featured featured-products ${visible ? 'is-visible' : ''}`} aria-labelledby="featured-products-title">
      <div className="featured-products__heading">
        <h2 id="featured-products-title"><span className="featured-products__slash" aria-hidden="true" />FEATURED PRODUCTS</h2>
        <a className="featured-products__view-all" href="/featured">VIEW ALL <ArrowUpRight size={15} /></a>
      </div>

      <div className="featured-products__filters" role="tablist" aria-label="Filter featured products">
        {filters.map((filter, index) => (
          <button
            key={filter}
            type="button"
            role="tab"
            aria-selected={activeFilter === filter}
            className={activeFilter === filter ? 'is-active' : ''}
            onClick={() => selectFilter(filter)}
            style={{ '--filter-index': index } as React.CSSProperties}
          >{filter}</button>
        ))}
        <span className="featured-products__indicator" style={{ '--active-filter': filters.indexOf(activeFilter) } as React.CSSProperties} aria-hidden="true" />
      </div>

      {error ? (
        <div className="featured-products__error-state" role="status">Some catalogue details are temporarily unavailable.</div>
      ) : loading ? (
        <ul className="featured-products__grid" aria-label="Loading featured products">
          {Array.from({ length: 8 }).map((_, index) => <li key={index}><SkeletonCard /></li>)}
        </ul>
      ) : displayed.length ? (
        <ul className={`featured-products__grid ${filtering ? 'is-filtering' : ''}`} aria-live="polite">
          {displayed.map((product, index) => (
            <li key={product.id}><FeaturedProductCard product={product} index={index} revealed={visible} onAdded={showToast} /></li>
          ))}
        </ul>
      ) : (
        <div className="empty-state featured-products__empty">
          <span className="empty-icon" aria-hidden="true">✳</span>
          <p>Featured products will appear here.</p>
        </div>
      )}

      <div className={`featured-products__toast ${toast ? 'is-visible' : ''}`} role="status" aria-live="polite">{toast || 'Added to cart'}</div>
    </section>
  )
}


export function NormalProducts({ products, loading, error }: {
  products: Product[]
  loading: boolean
  error: string | null
}) {
  const { sectionRef, visible } = useSectionReveal()
  const normalProducts = useMemo(() => products
    .filter(product => !product.is_featured && (product.category?.slug === 'die-cast' || product.category?.slug === 'rc-cars'))
    .slice(0, 8)
    .map(mapFeaturedProduct), [products])

  return (
    <section ref={sectionRef} className={`home-section home-featured featured-products normal-products ${visible ? 'is-visible' : ''}`} aria-labelledby="normal-products-title">
      <div className="featured-products__heading">
        <h2 id="normal-products-title"><span className="featured-products__slash" aria-hidden="true" />THE COLLECTION</h2>
        <span className="normal-products__eyebrow">STANDARD RELEASES</span>
      </div>

      {error ? (
        <div className="featured-products__error-state" role="status">Some catalogue details are temporarily unavailable.</div>
      ) : loading ? (
        <ul className="featured-products__grid" aria-label="Loading standard products">
          {Array.from({ length: 4 }).map((_, index) => <li key={index}><SkeletonCard /></li>)}
        </ul>
      ) : normalProducts.length ? (
        <ul className="featured-products__grid" aria-live="polite">
          {normalProducts.map((product, index) => (
            <li key={product.id}><FeaturedProductCard product={product} index={index} revealed={visible} onAdded={() => {}} /></li>
          ))}
        </ul>
      ) : (
        <div className="empty-state featured-products__empty">
          <span className="empty-icon" aria-hidden="true">✳</span>
          <p>More models are coming to the collection soon.</p>
        </div>
      )}
    </section>
  )
}
