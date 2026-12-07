import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowDownUp, ArrowRight, Check, ChevronDown, Filter, Heart, List, Search, ShoppingBag, SlidersHorizontal, X } from 'lucide-react'
import { SiteHeader } from '../components/SiteHeader'
import { SiteFooter } from '../components/SiteFooter'
import { addToCart, readWishlist, toggleWishlist } from '../lib/storefront'
import { featuredProductSamples, type FeaturedProduct } from '../data/featuredProducts'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import './featured-page.css'
import '../components/featured-products.css'

type SortOption = 'featured' | 'newest' | 'price-asc' | 'price-desc' | 'name'
type CategoryFilter = 'all' | 'die-cast' | 'rc' | 'new'
type ViewMode = 'grid' | 'list'
type Filters = {
  category: CategoryFilter
  sort: SortOption
  brand: string
  scale: string
  minPrice: string
  maxPrice: string
  inStock: boolean
  view: ViewMode
}

type ProductRecord = {
  id: string
  name: string
  slug: string
  brand: string
  category: 'DIE-CAST' | 'RC'
  scale: string | null
  price: number
  currency: string
  image: string | null
  images: string[]
  description: string
  stock: number
  isNew: boolean
  createdAt: string
  featuredOrder: number | null
  demo?: boolean
}

const DEFAULT_FILTERS: Filters = {
  category: 'all',
  sort: 'featured',
  brand: '',
  scale: '',
  minPrice: '',
  maxPrice: '',
  inStock: false,
  view: 'grid',
}

const DEMO_PRODUCTS: FeaturedProduct[] = [
  ...featuredProductSamples,
  { id: 'sample-09', slug: 'endurance-coupe-118', name: 'Endurance Coupe Racing Edition', brand: 'MAISTO', category: 'DIE-CAST', scale: '1:18', price: 2799, oldPrice: null, currency: 'INR', image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=85', hoverImage: null, badge: null, discountPercent: null, rating: null, inStock: true, isNew: false },
  { id: 'sample-10', slug: 'off-road-trail-116', name: 'Off-Road Trail RC Explorer', brand: 'TAMIYA', category: 'RC', scale: '1:16', price: 7499, oldPrice: null, currency: 'INR', image: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=900&q=85', hoverImage: null, badge: null, discountPercent: null, rating: null, inStock: true, isNew: false },
  { id: 'sample-11', slug: 'street-spec-164', name: 'Street Spec Collector Model', brand: 'HOT WHEELS', category: 'DIE-CAST', scale: '1:64', price: 599, oldPrice: null, currency: 'INR', image: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=900&q=85', hoverImage: null, badge: null, discountPercent: null, rating: null, inStock: true, isNew: true },
  { id: 'sample-12', slug: 'rally-sport-110', name: 'Rally Sport 4WD RC Machine', brand: 'TRAXXAS', category: 'RC', scale: '1:10', price: 16999, oldPrice: null, currency: 'INR', image: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=900&q=85', hoverImage: null, badge: null, discountPercent: null, rating: null, inStock: true, isNew: false },
]

function readFiltersFromUrl(): Filters {
  const params = new URLSearchParams(window.location.search)
  const category = params.get('category')
  const sort = params.get('sort')
  const view = params.get('view')
  return {
    category: category === 'die-cast' || category === 'rc' || category === 'new' ? category : 'all',
    sort: sort === 'newest' || sort === 'price-asc' || sort === 'price-desc' || sort === 'name' ? sort : 'featured',
    brand: params.get('brand') ?? '',
    scale: params.get('scale') ?? '',
    minPrice: params.get('minPrice') ?? '',
    maxPrice: params.get('maxPrice') ?? '',
    inStock: params.get('inStock') === '1',
    view: view === 'list' ? 'list' : 'grid',
  }
}

function writeFiltersToUrl(filters: Filters, replace = false) {
  const params = new URLSearchParams(window.location.search)
  const values: Record<string, string> = {
    category: filters.category,
    sort: filters.sort,
    brand: filters.brand,
    scale: filters.scale,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
    inStock: filters.inStock ? '1' : '',
    view: filters.view,
  }
  for (const [key, value] of Object.entries(values)) {
    if (!value || (key === 'category' && value === 'all') || (key === 'sort' && value === 'featured') || (key === 'view' && value === 'grid')) params.delete(key)
    else params.set(key, value)
  }
  const query = params.toString()
  const nextUrl = query ? `${window.location.pathname}?${query}` : window.location.pathname
  if (replace) window.history.replaceState(null, '', nextUrl)
  else window.history.pushState(null, '', nextUrl)
}

function getImageList(value: unknown): string[] {
  if (Array.isArray(value)) return value.filter((item): item is string => typeof item === 'string' && item.length > 0)
  if (typeof value === 'string') {
    try {
      const parsed: unknown = JSON.parse(value)
      if (Array.isArray(parsed)) return parsed.filter((item): item is string => typeof item === 'string')
    } catch {
      return value.startsWith('http') ? [value] : []
    }
  }
  if (value && typeof value === 'object') {
    return Object.values(value as Record<string, unknown>).filter((item): item is string => typeof item === 'string' && item.startsWith('http'))
  }
  return []
}

function mapProduct(row: Record<string, unknown>): ProductRecord {
  const images = getImageList(row.images)
  const thumbnail = typeof row.thumbnail_url === 'string' ? row.thumbnail_url : null
  const image = thumbnail || images[0] || (typeof row.image_url === 'string' ? row.image_url : null)
  const categoryText = String(row.category ?? '').toLowerCase()
  const stock = Number(row.stock_count ?? row.stock_quantity ?? 0)
  return {
    id: String(row.id),
    name: String(row.name ?? 'Untitled product'),
    slug: String(row.slug ?? row.id),
    brand: String(row.brand ?? 'THE TOY PITSHOP'),
    category: categoryText.includes('rc') || categoryText.includes('remote') ? 'RC' : 'DIE-CAST',
    scale: typeof row.scale === 'string' ? row.scale : null,
    price: Number(row.price ?? 0),
    currency: typeof row.currency === 'string' ? row.currency : 'INR',
    image,
    images: image ? [image, ...images.filter(item => item !== image)] : images,
    description: String(row.description ?? row.short_description ?? ''),
    stock: Number.isFinite(stock) ? stock : 0,
    isNew: row.is_new_arrival === true,
    createdAt: String(row.created_at ?? ''),
    featuredOrder: typeof row.featured_order === 'number' ? row.featured_order : null,
  }
}

function mapDemoProduct(product: FeaturedProduct): ProductRecord {
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    brand: product.brand,
    category: product.category,
    scale: product.scale,
    price: product.price,
    currency: product.currency,
    image: product.image,
    images: product.image ? [product.image] : [],
    description: 'Developer preview sample. This product is illustrative and is not live catalogue inventory.',
    stock: product.inStock ? 1 : 0,
    isNew: product.isNew,
    createdAt: '',
    featuredOrder: null,
    demo: true,
  }
}

function formatPrice(price: number, currency: string) {
  try {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency, maximumFractionDigits: 0 }).format(price)
  } catch {
    return `₹${price.toLocaleString('en-IN')}`
  }
}

function useHeroActivity(ref: React.RefObject<HTMLElement | null>) {
  const [active, setActive] = useState(false)
  useEffect(() => {
    const element = ref.current
    if (!element) return
    let inView = false
    const update = () => setActive(inView && document.visibilityState === 'visible')
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      update()
    }, { threshold: 0.08 })
    observer.observe(element)
    document.addEventListener('visibilitychange', update)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [ref])
  return active
}

function ProductSkeleton() {
  return <article className="featured-page-skeleton" aria-hidden="true"><div className="featured-page-skeleton__media" /><span /><span /><b /></article>
}

function ProductCardView({ product, index, onQuickView, onToast }: {
  product: ProductRecord
  index: number
  onQuickView: (product: ProductRecord, trigger: HTMLElement) => void
  onToast: (message: string) => void
}) {
  const [wishlisted, setWishlisted] = useState(() => readWishlist().includes(product.id))
  const [added, setAdded] = useState(false)
  const cardRef = useRef<HTMLElement>(null)

  function pointerMove(event: React.PointerEvent<HTMLElement>) {
    if (event.pointerType !== 'mouse' || !window.matchMedia('(hover: hover) and (pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const rect = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width
    const y = (event.clientY - rect.top) / rect.height
    event.currentTarget.style.setProperty('--tilt-x', `${(0.5 - y) * 12}deg`)
    event.currentTarget.style.setProperty('--tilt-y', `${(x - 0.5) * 12}deg`)
    event.currentTarget.style.setProperty('--spot-x', `${x * 100}%`)
    event.currentTarget.style.setProperty('--spot-y', `${y * 100}%`)
  }

  function resetPointer() {
    const card = cardRef.current
    if (!card) return
    card.style.setProperty('--tilt-x', '0deg')
    card.style.setProperty('--tilt-y', '0deg')
    card.style.setProperty('--spot-x', '50%')
    card.style.setProperty('--spot-y', '50%')
  }

  function add(event: React.MouseEvent<HTMLButtonElement>) {
    if (product.stock < 1 || product.demo) return
    try {
      addToCart(product.id)
      setAdded(true)
      onToast('Added to cart')
      const cart = document.querySelector('.header-actions a[href="/cart"]')
      if (cart && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const start = event.currentTarget.getBoundingClientRect()
        const end = cart.getBoundingClientRect()
        const dot = document.createElement('span')
        dot.className = 'featured-page-flight'
        dot.style.left = `${start.left + start.width / 2}px`
        dot.style.top = `${start.top + start.height / 2}px`
        dot.style.setProperty('--featured-page-flight-x', `${end.left + end.width / 2 - start.left - start.width / 2}px`)
        dot.style.setProperty('--featured-page-flight-y', `${end.top + end.height / 2 - start.top - start.height / 2}px`)
        document.body.appendChild(dot)
        requestAnimationFrame(() => dot.classList.add('featured-page-flight--active'))
        window.setTimeout(() => dot.remove(), 700)
      }
      window.setTimeout(() => setAdded(false), 1500)
    } catch (error) {
      console.error('[Toy Pitshop] Add to cart failed:', error)
      onToast('Could not add this product. Please try again.')
    }
  }

  function wishlist() {
    if (product.demo) return
    setWishlisted(toggleWishlist(product.id))
    onToast(wishlisted ? 'Removed from wishlist' : 'Added to wishlist')
  }

  return (
    <article ref={cardRef} className="featured-card featured-page-card is-revealed" style={{ '--card-index': index } as React.CSSProperties} onPointerMove={pointerMove} onPointerLeave={resetPointer}>
      <div className="featured-card__media">
        {product.image ? <img className="featured-card__image featured-card__image--primary" src={product.image} alt={product.name} loading="lazy" decoding="async" /> : <div className="featured-card__placeholder"><span>THE TOY PITSHOP</span><b>{product.category}</b></div>}
        {product.images[1] && <img className="featured-card__image featured-card__image--secondary" src={product.images[1]} alt="" loading="lazy" decoding="async" />}
        {product.demo && <span className="featured-card__badge">DEMO SAMPLE</span>}
        {!product.demo && product.isNew && <span className="featured-card__badge featured-card__badge--new">NEW</span>}
        {!product.demo && product.stock < 1 && <span className="featured-card__badge featured-card__badge--out-of-stock">OUT OF STOCK</span>}
        <button className={`featured-card__wishlist ${wishlisted ? 'is-active' : ''}`} type="button" onClick={wishlist} aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`} aria-pressed={wishlisted} disabled={product.demo}><Heart size={17} fill={wishlisted ? 'currentColor' : 'none'} /></button>
        <button className="featured-page-quick-view" type="button" onClick={event => onQuickView(product, event.currentTarget)} aria-label={`Quick view ${product.name}`}>QUICK VIEW</button>
        <div className="featured-card__image-cta"><button type="button" onClick={add} disabled={product.stock < 1 || product.demo}><span>{added ? <Check size={15} /> : <ShoppingBag size={15} />}</span><span>{product.demo ? 'DEMO ONLY' : product.stock < 1 ? 'OUT OF STOCK' : added ? 'ADDED TO CART' : 'ADD TO CART'}</span></button></div>
      </div>
      <div className="featured-card__content">
        <div className="featured-card__eyebrow"><span>{product.category}</span><span>{product.brand}</span></div>
        <h3><a href={product.demo ? undefined : `/products/${product.slug}`} onClick={event => { if (product.demo) event.preventDefault() }}>{product.name}</a></h3>
        <div className="featured-card__details">{product.scale && <span className="featured-card__scale">{product.scale}</span>}</div>
        <div className="featured-card__price-row"><div className="featured-card__price"><strong>{formatPrice(product.price, product.currency)}</strong></div>{!product.demo && <span className="featured-card__stock">{product.stock > 0 ? 'IN STOCK' : 'SOLD OUT'}</span>}</div>
        <button className="featured-card__mobile-add" type="button" onClick={add} disabled={product.stock < 1 || product.demo}>{added ? <Check size={15} /> : <ShoppingBag size={15} />}{product.demo ? 'DEMO ONLY' : product.stock > 0 ? (added ? 'ADDED TO CART' : 'ADD TO CART') : 'OUT OF STOCK'}</button>
      </div>
    </article>
  )
}

function QuickView({ product, onClose, onToast, triggerRef }: {
  product: ProductRecord
  onClose: () => void
  onToast: (message: string) => void
  triggerRef: React.RefObject<HTMLElement | null>
}) {
  const dialogRef = useRef<HTMLElement>(null)
  const [imageIndex, setImageIndex] = useState(0)
  const [wishlisted, setWishlisted] = useState(() => readWishlist().includes(product.id))
  const [added, setAdded] = useState(false)

  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
    dialogRef.current?.focus()
    function keydown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
      if (event.key !== 'Tab' || !dialogRef.current) return
      const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>('button:not(:disabled),a[href],input,select,textarea,[tabindex]:not([tabindex="-1"])'))
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && (document.activeElement === last || document.activeElement === dialogRef.current)) { event.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', keydown)
    return () => {
      document.removeEventListener('keydown', keydown)
      ;(triggerRef.current ?? previous)?.focus()
    }
  }, [onClose, triggerRef])

  const images = product.images.length ? product.images : []
  function add() {
    if (product.stock < 1 || product.demo) return
    try {
      addToCart(product.id)
      setAdded(true)
      onToast('Added to cart')
    } catch (error) {
      console.error('[Toy Pitshop] Quick view add to cart failed:', error)
      onToast('Could not add this product. Please try again.')
    }
  }

  return (
    <div className="featured-page-modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}>
      <section ref={dialogRef} className="featured-page-modal" role="dialog" aria-modal="true" aria-labelledby="featured-page-modal-title" tabIndex={-1}>
        <button className="featured-page-modal__close" type="button" onClick={onClose} aria-label="Close quick view"><X /></button>
        <div className="featured-page-modal__gallery">
          {images[imageIndex] ? <img src={images[imageIndex]} alt={product.name} /> : <div className="featured-card__placeholder"><b>{product.category}</b></div>}
          {images.length > 1 && <div className="featured-page-modal__thumbs">{images.map((src, index) => <button type="button" key={src} className={imageIndex === index ? 'is-active' : ''} onClick={() => setImageIndex(index)} aria-label={`Show product image ${index + 1}`}><img src={src} alt="" /></button>)}</div>}
        </div>
        <div className="featured-page-modal__details">
          <span className="featured-page-eyebrow">{product.brand} / {product.category}</span>
          <h2 id="featured-page-modal-title">{product.name}</h2>
          <p className="featured-page-modal__scale">{product.scale || 'Scale not specified'}</p>
          <strong className="featured-page-modal__price">{formatPrice(product.price, product.currency)}</strong>
          <p className="featured-page-modal__stock">{product.demo ? 'DEMO SAMPLE — NOT FOR SALE' : product.stock > 0 ? 'IN STOCK' : 'OUT OF STOCK'}</p>
          <p className="featured-page-modal__description">{product.description || 'No additional product description is available.'}</p>
          <div className="featured-page-modal__actions">
            <button type="button" className="featured-page-button" onClick={add} disabled={product.stock < 1 || product.demo}>{added ? <Check /> : <ShoppingBag />}{product.demo ? 'DEMO ONLY' : added ? 'ADDED TO CART' : 'ADD TO CART'}</button>
            <button type="button" className="featured-page-icon-button" onClick={() => { if (!product.demo) { setWishlisted(toggleWishlist(product.id)); onToast(wishlisted ? 'Removed from wishlist' : 'Added to wishlist') } }} disabled={product.demo} aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'} aria-pressed={wishlisted}><Heart fill={wishlisted ? 'currentColor' : 'none'} /></button>
          </div>
        </div>
      </section>
    </div>
  )
}

export function FeaturedPage() {
  const heroRef = useRef<HTMLElement>(null)
  const heroActive = useHeroActivity(heroRef)
  const [filters, setFilters] = useState<Filters>(readFiltersFromUrl)
  const [products, setProducts] = useState<ProductRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [retrying, setRetrying] = useState(false)
  const [error, setError] = useState(false)
  const [demoMode, setDemoMode] = useState(false)
  const [visibleCount, setVisibleCount] = useState(12)
  const [loadingMore, setLoadingMore] = useState(false)
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const [quickView, setQuickView] = useState<ProductRecord | null>(null)
  const quickViewTriggerRef = useRef<HTMLElement | null>(null)
  const [toast, setToast] = useState('')
  const [cursorSpot, setCursorSpot] = useState({ x: 50, y: 50 })
  const [animatedCount, setAnimatedCount] = useState(0)
  const gridRef = useRef<HTMLDivElement>(null)
  const toastTimer = useRef<number | undefined>(undefined)
  const demoRequested = import.meta.env.DEV && new URLSearchParams(window.location.search).get('demo') === '1'

  const loadProducts = useCallback(async () => {
    setLoading(true)
    setError(false)
    if (demoRequested) {
      setProducts(DEMO_PRODUCTS.map(mapDemoProduct))
      setDemoMode(true)
      setLoading(false)
      return
    }
    setDemoMode(false)
    if (!isSupabaseConfigured || !supabase) {
      setProducts([])
      setError(true)
      setLoading(false)
      return
    }
    try {
      const { data, error: requestError } = await supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(500)
      if (requestError) throw requestError
      const featuredRows = (data ?? []).filter((row: Record<string, unknown>) => String(row.type ?? '').toLowerCase() === 'featured')
      setProducts(featuredRows.map((row: Record<string, unknown>) => mapProduct(row)))
    } catch (requestError) {
      console.error('[Toy Pitshop] Featured catalogue request failed:', requestError)
      setProducts([])
      setError(true)
    } finally {
      setLoading(false)
    }
  }, [demoRequested])

  useEffect(() => { void loadProducts() }, [loadProducts])

  useEffect(() => {
    function onPopState() { setFilters(readFiltersFromUrl()) }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => {
    document.title = 'Featured Products | The Toy Pitshop'
    let description = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    const originalDescription = description?.content
    if (!description) {
      description = document.createElement('meta')
      description.name = 'description'
      document.head.appendChild(description)
    }
    description.content = 'Explore featured die-cast models and RC cars curated for collectors at The Toy Pitshop.'
    const script = document.createElement('script')
    script.type = 'application/ld+json'
    script.dataset.featuredPage = 'true'
    document.head.appendChild(script)
    return () => {
      document.title = 'The Toy Pitshop — Collect the thrill'
      if (description) {
        if (originalDescription !== undefined) description.content = originalDescription
        else description.remove()
      }
      script.remove()
    }
  }, [])



  useEffect(() => {
    if (!heroActive || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    const start = performance.now()
    const duration = 720
    const target = products.length
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration)
      setAnimatedCount(Math.round(target * (1 - Math.pow(1 - progress, 3))))
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [heroActive, products.length])

  useEffect(() => {
    setAnimatedCount(window.matchMedia('(prefers-reduced-motion: reduce)').matches ? products.length : 0)
  }, [products.length])

  useEffect(() => () => window.clearTimeout(toastTimer.current), [])

  const brands = useMemo(() => [...new Set(products.map(product => product.brand).filter(Boolean))].sort(), [products])
  const scales = useMemo(() => [...new Set(products.map(product => product.scale).filter((scale): scale is string => Boolean(scale)))].sort(), [products])

  const filteredProducts = useMemo(() => {
    const filtered = products.filter(product => {
      if (filters.category === 'die-cast' && product.category !== 'DIE-CAST') return false
      if (filters.category === 'rc' && product.category !== 'RC') return false
      if (filters.category === 'new' && !product.isNew) return false
      if (filters.brand && product.brand !== filters.brand) return false
      if (filters.scale && product.scale !== filters.scale) return false
      if (filters.inStock && product.stock < 1) return false
      if (filters.minPrice && product.price < Number(filters.minPrice)) return false
      if (filters.maxPrice && product.price > Number(filters.maxPrice)) return false
      return true
    })
    return filtered.sort((a, b) => {
      if (filters.sort === 'newest') return b.createdAt.localeCompare(a.createdAt)
      if (filters.sort === 'price-asc') return a.price - b.price
      if (filters.sort === 'price-desc') return b.price - a.price
      if (filters.sort === 'name') return a.name.localeCompare(b.name)
      return (a.featuredOrder ?? Number.MAX_SAFE_INTEGER) - (b.featuredOrder ?? Number.MAX_SAFE_INTEGER) || b.createdAt.localeCompare(a.createdAt)
    })
  }, [products, filters])

  useEffect(() => {
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    const script = document.querySelector<HTMLScriptElement>('script[data-featured-page="true"]')
    if (script) {
      const realProducts = filteredProducts.filter(product => !product.demo).slice(0, visibleCount)
      script.textContent = realProducts.length ? JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'Featured Products — The Toy Pitshop',
        itemListElement: realProducts.map((product, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          url: `${window.location.origin}/products/${product.slug}`,
          name: product.name,
        })),
      }) : ''
    }
    if (description && error) description.content = 'Featured products are temporarily unavailable. Please try again.'
  }, [products, visibleCount, error])

  useEffect(() => { setVisibleCount(12) }, [filters])
  useEffect(() => { writeFiltersToUrl(filters, true) }, []) // Keep the initial query intact; state changes are pushed below.

  function updateFilters(next: Partial<Filters>) {
    const updated = { ...filters, ...next }
    setFilters(updated)
    writeFiltersToUrl(updated)
  }

  function clearFilters() {
    const cleared = { ...DEFAULT_FILTERS }
    setFilters(cleared)
    writeFiltersToUrl(cleared)
    setMobileFiltersOpen(false)
  }

  function showToast(message: string) {
    setToast(message)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(''), 2300)
  }

  function openQuickView(product: ProductRecord, trigger: HTMLElement) {
    quickViewTriggerRef.current = trigger
    setQuickView(product)
  }

  const resetQuickView = useCallback(() => setQuickView(null), [])

  function loadMore() {
    setLoadingMore(true)
    window.setTimeout(() => {
      setVisibleCount(count => Math.min(count + 12, filteredProducts.length))
      setLoadingMore(false)
    }, 360)
  }

  const activeChips = [
    filters.category !== 'all' ? { key: 'category', label: filters.category.toUpperCase(), clear: () => updateFilters({ category: 'all' }) } : null,
    filters.brand ? { key: 'brand', label: filters.brand, clear: () => updateFilters({ brand: '' }) } : null,
    filters.scale ? { key: 'scale', label: filters.scale, clear: () => updateFilters({ scale: '' }) } : null,
    filters.minPrice ? { key: 'minPrice', label: `MIN ${filters.minPrice}`, clear: () => updateFilters({ minPrice: '' }) } : null,
    filters.maxPrice ? { key: 'maxPrice', label: `MAX ${filters.maxPrice}`, clear: () => updateFilters({ maxPrice: '' }) } : null,
    filters.inStock ? { key: 'inStock', label: 'IN STOCK', clear: () => updateFilters({ inStock: false }) } : null,
  ].filter((chip): chip is { key: string; label: string; clear: () => void } => Boolean(chip))

  function filterControls() {
    return <>
      <label className="featured-page-control"><span>BRAND</span><select value={filters.brand} onChange={event => updateFilters({ brand: event.target.value })}><option value="">All brands</option>{brands.map(brand => <option key={brand} value={brand}>{brand}</option>)}</select></label>
      <label className="featured-page-control"><span>SCALE</span><select value={filters.scale} onChange={event => updateFilters({ scale: event.target.value })}><option value="">All scales</option>{scales.map(scale => <option key={scale} value={scale}>{scale}</option>)}</select></label>
      <div className="featured-page-price-filter"><span>PRICE RANGE</span><div><label><span className="featured-page-sr-only">Minimum price</span><input inputMode="numeric" type="number" min="0" placeholder="Min ₹" value={filters.minPrice} onChange={event => updateFilters({ minPrice: event.target.value })} /></label><label><span className="featured-page-sr-only">Maximum price</span><input inputMode="numeric" type="number" min="0" placeholder="Max ₹" value={filters.maxPrice} onChange={event => updateFilters({ maxPrice: event.target.value })} /></label></div></div>
      <label className="featured-page-stock"><input type="checkbox" checked={filters.inStock} onChange={event => updateFilters({ inStock: event.target.checked })} /><span>IN STOCK</span></label>
    </>
  }

  const visibleProducts = filteredProducts.slice(0, visibleCount)
  const spotlightProducts = filteredProducts.slice(0, 3)
  const hasFilters = activeChips.length > 0

  return (
    <div className="app-shell featured-page-shell">
      <SiteHeader />
      <main className="featured-page-main">
        <section ref={heroRef} className={`featured-page-hero ${heroActive ? 'featured-page-hero--active' : ''}`} aria-labelledby="featured-page-title">
          <div className="featured-page-speed-lines" aria-hidden="true"><i /><i /><i /><i /><i /></div>
          <div className="featured-page-hero-copy">
            <span className="featured-page-eyebrow">THE TOY PITSHOP / CURATED COLLECTION</span>
            <h1 id="featured-page-title"><span className="featured-page-title-mask"><span>FEATURED <em>PRODUCTS.</em></span></span></h1>
            <p>Standout models, collector favourites and machines worth a closer look.</p>
            <div className="featured-page-live-count" aria-live="polite"><span className="featured-page-live-dot" /> <strong>{animatedCount}</strong> <span>FEATURED MODELS IN THE GARAGE</span></div>
          </div>
          <div className="featured-page-gauge" aria-hidden="true">
            <svg viewBox="0 0 220 132" role="img">
              <path d="M25 112 A85 85 0 0 1 195 112" fill="none" stroke="rgba(255,255,255,.13)" strokeWidth="7" strokeLinecap="round" />
              <path d="M142 39 A85 85 0 0 1 195 112" fill="none" stroke="#e63b35" strokeWidth="7" strokeLinecap="round" />
              <g fill="#888" fontSize="8" fontFamily="sans-serif"><text x="25" y="125">0</text><text x="104" y="19">5</text><text x="190" y="125">10</text></g>
              <path className="featured-page-gauge-needle" d="M110 111 L174 44" stroke="#f4f1ed" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="110" cy="111" r="6" fill="#e63b35" />
              <text x="110" y="93" fill="#aaa" fontSize="7" textAnchor="middle" letterSpacing="2">RPM × 1000</text>
            </svg>
          </div>
          <div className="featured-page-marquee" aria-label="Die-cast, RC cars, collectibles, featured">
            <div className="featured-page-marquee-track"><span>DIE-CAST <i>·</i> RC CARS <i>·</i> COLLECTIBLES <i>·</i> FEATURED <i>·</i></span><span aria-hidden="true">DIE-CAST <i>·</i> RC CARS <i>·</i> COLLECTIBLES <i>·</i> FEATURED <i>·</i></span></div>
          </div>
        </section>

        <section className="featured-page-catalogue" aria-label="Featured product catalogue">
          <div className="featured-page-toolbar">
            <div className="featured-page-tabs" role="tablist" aria-label="Product category">
              {(['all', 'die-cast', 'rc', 'new'] as CategoryFilter[]).map(category => <button key={category} type="button" role="tab" aria-selected={filters.category === category} className={filters.category === category ? 'is-active' : ''} onClick={() => updateFilters({ category })}>{category === 'all' ? 'ALL' : category === 'rc' ? 'RC' : category.toUpperCase()}</button>)}
              <span className="featured-page-tab-indicator" style={{ '--featured-page-tab-index': ['all', 'die-cast', 'rc', 'new'].indexOf(filters.category) } as React.CSSProperties} />
            </div>
            <label className="featured-page-sort"><ArrowDownUp size={14} /><span className="featured-page-sr-only">Sort products</span><select value={filters.sort} onChange={event => updateFilters({ sort: event.target.value as SortOption })}><option value="featured">Featured</option><option value="newest">Newest</option><option value="price-asc">Price low to high</option><option value="price-desc">Price high to low</option><option value="name">Name A-Z</option></select><ChevronDown size={13} /></label>
            <div className="featured-page-desktop-filters">{filterControls()}</div>
            <div className="featured-page-view-toggle" aria-label="Product layout">
              <button type="button" className={filters.view === 'grid' ? 'is-active' : ''} onClick={() => updateFilters({ view: 'grid' })} aria-label="Grid view" aria-pressed={filters.view === 'grid'}><span className="featured-page-grid-icon" /></button>
              <button type="button" className={filters.view === 'list' ? 'is-active' : ''} onClick={() => updateFilters({ view: 'list' })} aria-label="List view" aria-pressed={filters.view === 'list'}><List size={16} /></button>
            </div>
            <button className="featured-page-mobile-filter-button" type="button" onClick={() => setMobileFiltersOpen(true)}><SlidersHorizontal size={15} /> FILTERS</button>
          </div>

          {hasFilters && <div className="featured-page-chips" aria-label="Active filters">{activeChips.map(chip => <button type="button" key={chip.key} onClick={chip.clear}>{chip.label}<X size={12} /></button>)}<button className="featured-page-clear" type="button" onClick={clearFilters}>CLEAR ALL</button></div>}

          <div className="featured-page-results"><span aria-live="polite">Showing {Math.min(visibleCount, filteredProducts.length)} of {filteredProducts.length}</span><span>{demoMode ? 'DEVELOPMENT DEMO · SAMPLE DATA' : 'CURATED COLLECTION'}</span></div>

          {error ? (
            <div className="featured-page-error" role="alert"><span className="featured-page-error-icon"><Search size={18} /></span><strong>We couldn't load the collection.</strong><p>Something interrupted the catalogue request. Your collection is safe — please try again.</p><button type="button" onClick={() => { setRetrying(true); void loadProducts().finally(() => setRetrying(false)) }} disabled={retrying}>{retrying ? 'TRYING AGAIN…' : 'TRY AGAIN'} <ArrowRight size={14} /></button></div>
          ) : loading ? (
            <div className="featured-page-grid" aria-label="Loading featured products">{Array.from({ length: 8 }).map((_, index) => <ProductSkeleton key={index} />)}</div>
          ) : products.length === 0 ? (
            <div className="featured-page-empty"><span className="featured-page-empty-mark">TP.</span><h2>Featured products will appear here.</h2><p>Check back when the next models join the collection.</p></div>
          ) : filteredProducts.length === 0 ? (
            <div className="featured-page-empty"><span className="featured-page-empty-mark">0.</span><h2>No products match your filters.</h2><p>Try removing a filter to see more of the collection.</p><button type="button" onClick={clearFilters}>RESET FILTERS</button></div>
          ) : (
            <>
              {spotlightProducts.length > 0 && filters.category === 'all' && filters.sort === 'featured' && !filters.brand && !filters.scale && !filters.minPrice && !filters.maxPrice && !filters.inStock && <section className="featured-page-spotlight" aria-label="Spotlight products"><div className="featured-page-section-heading"><span>01 / THE FRONT RUNNERS</span><h2>IN THE <em>SPOTLIGHT.</em></h2></div><div className="featured-page-spotlight-row">{spotlightProducts.map((product, index) => <div className="featured-page-spotlight-item" key={product.id}><ProductCardView product={product} index={index} onQuickView={openQuickView} onToast={showToast} /></div>)}</div></section>}
              <div className="featured-page-section-heading featured-page-grid-heading"><span>02 / THE FULL LINE-UP</span><h2>THE <em>COLLECTION.</em></h2></div>
              <div ref={gridRef} className="featured-page-grid-wrap" onPointerMove={event => { if (event.pointerType !== 'mouse' || window.matchMedia('(max-width: 760px)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return; const rect = event.currentTarget.getBoundingClientRect(); setCursorSpot({ x: ((event.clientX - rect.left) / rect.width) * 100, y: ((event.clientY - rect.top) / rect.height) * 100 }) }}>
                <div className={`featured-page-grid ${filters.view === 'list' ? 'featured-page-grid--list' : ''}`} style={{ '--featured-page-spot-x': `${cursorSpot.x}%`, '--featured-page-spot-y': `${cursorSpot.y}%` } as React.CSSProperties}>
                  {visibleProducts.filter(product => !(filters.category === 'all' && filters.sort === 'featured' && !filters.brand && !filters.scale && !filters.minPrice && !filters.maxPrice && !filters.inStock && spotlightProducts.some(spotlight => spotlight.id === product.id))).map((product, index) => <ProductCardView key={product.id} product={product} index={index} onQuickView={openQuickView} onToast={showToast} />)}
                  {loadingMore && Array.from({ length: Math.min(4, filteredProducts.length - visibleCount) }).map((_, index) => <ProductSkeleton key={`more-${index}`} />)}
                </div>
              </div>
              {visibleCount < filteredProducts.length && <div className="featured-page-load-more"><button type="button" onClick={loadMore} disabled={loadingMore}>{loadingMore ? 'LOADING…' : 'LOAD MORE'} <ArrowRight size={15} /></button><span>{visibleCount} / {filteredProducts.length}</span></div>}
            </>
          )}
        </section>
      </main>
      <SiteFooter />
      {mobileFiltersOpen && <div className="featured-page-sheet-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setMobileFiltersOpen(false) }}><section className="featured-page-sheet" role="dialog" aria-modal="true" aria-labelledby="featured-page-sheet-title"><div className="featured-page-sheet-heading"><h2 id="featured-page-sheet-title">FILTER COLLECTION</h2><button type="button" onClick={() => setMobileFiltersOpen(false)} aria-label="Close filters"><X /></button></div>{filterControls()}<button className="featured-page-button" type="button" onClick={() => setMobileFiltersOpen(false)}>SHOW {filteredProducts.length} PRODUCTS</button><button className="featured-page-sheet-clear" type="button" onClick={clearFilters}>CLEAR ALL FILTERS</button></section></div>}
      {quickView && <QuickView product={quickView} onClose={resetQuickView} onToast={showToast} triggerRef={quickViewTriggerRef} />}
      <div className={`featured-page-toast ${toast ? 'featured-page-toast--visible' : ''}`} role="status" aria-live="polite">{toast}</div>
    </div>
  )
}
