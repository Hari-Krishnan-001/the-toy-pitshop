import { useState } from 'react'
import { ArrowDown, ArrowRight, ArrowUpRight, BadgeCheck, Gauge, PackageCheck, Tags } from 'lucide-react'
import { supabase } from './lib/supabase'
import { SiteHeader } from './components/SiteHeader'
import { SiteFooter } from './components/SiteFooter'
import { ProductCard } from './components/ProductCard'
import { useHomeData } from './hooks/useHomeData'

function SectionHeading({ kicker, title, link }: { kicker: string; title: string; link?: string }) {
  return <div className="section-heading"><div><span className="eyebrow">{kicker}</span><h2>{title}</h2></div>{link && <a className="text-link" href={link}>VIEW ALL <ArrowUpRight size={17} /></a>}</div>
}

function EmptyState({ label }: { label: string }) {
  return <div className="empty-state"><span className="empty-icon">✳</span><p>{label}</p><small>New additions will appear here when published.</small></div>
}

export default function App() {
  const { categories, featured, newArrivals, brands, loading, error } = useHomeData()
  const [activeFilter, setActiveFilter] = useState('All')
  const [heroSlide, setHeroSlide] = useState(0)
  const [newsletterStatus, setNewsletterStatus] = useState('')
  const visibleFeatured = featured.filter(product => activeFilter === 'All' || (activeFilter === 'New' ? product.is_new_arrival : activeFilter === 'RC' ? product.category?.slug === 'rc-cars' : product.category?.slug === 'die-cast'))
  async function subscribe(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const email = String(new FormData(form).get('email') ?? '').trim().toLowerCase()
    if (!email || !supabase) { setNewsletterStatus('Newsletter sign-up is not available yet. Please try again later.'); return }
    const { error: subscribeError } = await supabase.from('newsletter_subscribers').insert({ email })
    if (subscribeError?.code === '23505') setNewsletterStatus('You are already on the list. Thanks!')
    else if (subscribeError) { console.error('[Toy Pitshop] Newsletter subscription failed:', subscribeError); setNewsletterStatus('We could not save your email right now. Please try again later.') }
    else { setNewsletterStatus('You are on the list. Watch this space!'); form.reset() }
  }

  return (
    <div className="app-shell">
      <div className="announcement-bar"><span>MADE FOR THE LOVE OF MACHINES</span><span className="announcement-right"><BadgeCheck size={13} /> A COLLECTOR'S PIT LANE</span></div>
      <SiteHeader />

      <main>
        <section className="hero">
          <div className="hero-grid" />
          <div className="hero-copy">
            <span className="eyebrow hero-eyebrow hero-enter">THE COLLECTOR'S GARAGE</span>
            <h1 className="hero-enter hero-enter-delay-1">SMALL SCALE.<br /><em>BIG</em> PASSION.</h1>
            <p className="hero-enter hero-enter-delay-2">From iconic die-cast legends to high-performance RC machines. Find the next piece of your collection.</p>
            <div className="hero-actions"><a className="button button-primary" href="/category/die-cast">EXPLORE DIE-CAST <ArrowUpRight size={17} /></a><a className="button button-ghost" href="/category/rc-cars">DISCOVER RC CARS <ArrowRight size={17} /></a></div>
            <div className="hero-note"><span className="note-line" /> BUILT FOR THOSE WHO NEVER OUTGREW THE DRIVE</div>
          </div>
          <div className="hero-art hero-enter hero-enter-delay-2">
            <div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" />
            <div className="hero-number">0{heroSlide + 1}<span> / 02</span></div>
            <div className="hero-car">
              <div className="car-glow" />
              <svg viewBox="0 0 720 300" role="img" aria-label="Stylized sports car illustration">
                <defs><linearGradient id="body" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#f45a50"/><stop offset=".5" stopColor="#b91f24"/><stop offset="1" stopColor="#541015"/></linearGradient><linearGradient id="glass" x1="0" x2="1"><stop stopColor="#a8c3cc"/><stop offset="1" stopColor="#1b2930"/></linearGradient></defs>
                <path d="M72 194 120 160l82-18 87-76c18-16 39-23 68-23h92c31 0 56 13 79 39l60 67 48 19c18 7 27 19 27 36v25H53v-17c0-10 6-16 19-18Z" fill="url(#body)" stroke="#ff8b80" strokeWidth="3"/>
                <path d="m309 79-78 66h127V59h-12c-15 0-27 6-37 20Zm66-20v86h190l-49-55c-14-19-29-31-54-31h-87Z" fill="url(#glass)" stroke="#f2a29b" strokeWidth="3"/>
                <path d="m125 165 80-14h357l65 23-35 8H105Z" fill="#f36b60" opacity=".45"/>
                <path d="M72 198h67m477 0h55" stroke="#fff1dd" strokeWidth="7" strokeLinecap="round"/><path d="M70 215h570" stroke="#27090b" strokeWidth="9"/>
                <circle cx="190" cy="221" r="47" fill="#090909" stroke="#aaa" strokeWidth="7"/><circle cx="190" cy="221" r="22" fill="#424242" stroke="#d9d9d9" strokeWidth="5"/><circle cx="530" cy="221" r="47" fill="#090909" stroke="#aaa" strokeWidth="7"/><circle cx="530" cy="221" r="22" fill="#424242" stroke="#d9d9d9" strokeWidth="5"/>
                <path d="M190 199v44m-22-22h44m318-22v44m-22-22h44" stroke="#888" strokeWidth="4"/>
                <path d="m102 185 41-9m470 9 31 9" stroke="#fff" strokeWidth="4" opacity=".6"/>
              </svg>
            </div>
            <div className="hero-art-caption"><span>THE ART OF THE DRIVE</span><span>EST. FOR ENTHUSIASTS</span></div><div className="hero-slider">{[0,1].map(index => <button key={index} type="button" className={heroSlide === index ? "is-active" : ""} aria-label={index === 0 ? "Die-cast slide" : "RC cars slide"} onClick={() => setHeroSlide(index)} />)}</div>
          </div>
          <a className="scroll-cue" href="#discover"><ArrowDown size={16} /> SCROLL TO EXPLORE</a>
          <div className="hero-side-label">PIT LANE / 001</div>
        </section>

        <section className="trust-strip" aria-label="Store benefits">
          <div><PackageCheck /><span><b>COLLECTOR FOCUSED</b><small>A home for model enthusiasts</small></span></div>
          <div><Tags /><span><b>CURATED CATEGORIES</b><small>Explore the catalogue</small></span></div>
          <div><Gauge /><span><b>DETAIL OBSESSED</b><small>Every model has a story</small></span></div>
          <div><BadgeCheck /><span><b>LIVE CATALOGUE</b><small>Published from our database</small></span></div>
        </section>

        <section className="content-section category-section" id="discover">
          <SectionHeading kicker="PICK YOUR GRID" title="FIND YOUR MACHINE" />
          {loading ? <div className="category-grid">{Array.from({ length: 2 }).map((_, i) => <div className="category-skeleton" key={i} />)}</div> : categories.length ? (
            <div className="category-grid">{categories.map((category, index) => <a className="category-tile" href={`/category/${category.slug}`} key={category.id}>
              {category.image_url && <img src={category.image_url} alt="" loading="lazy" />}
              <div className="category-shade" /><span className="category-index">0{index + 1} / CATEGORY</span><div className="category-title"><h3>{category.name}</h3><p>{category.description}</p></div><span className="category-arrow"><ArrowUpRight /></span>
            </a>)}</div>
          ) : <EmptyState label="Categories are waiting in the garage." />}
        </section>

        <section className="content-section featured-section">
          <SectionHeading kicker="THE PIT WALL PICKS" title="FEATURED MACHINES" link="/shop?filter=featured" /><div className="filter-chips">{["All","Die-Cast","RC","New"].map(filter => <button key={filter} type="button" className={activeFilter === filter ? "active" : ""} onClick={() => setActiveFilter(filter)}>{filter}</button>)}</div>
          {error && <p className="inline-notice">{error}</p>}
          {loading ? <div className="product-grid">{Array.from({ length: 4 }).map((_, i) => <div className="product-skeleton" key={i} />)}</div> : visibleFeatured.length ? <div className="product-grid">{visibleFeatured.map(product => <ProductCard product={product} key={product.id} />)}</div> : <div className="empty-product-grid"><b>YOUR NEXT FAVOURITE IS ON THE WAY</b><p>New machines are being added to the garage. Check back soon.</p></div>}
        </section>

        <section className="manifesto">
          <div className="manifesto-photo" role="img" aria-label="Collector model car display shelf"><span>THE COLLECTOR GARAGE</span></div>
          <div><span className="eyebrow">MORE THAN A MINIATURE</span><h2>IT'S NOT ABOUT<br />THE <em>SIZE.</em><br />IT'S THE FEELING.</h2><p>A shelf can be a starting grid. A controller can be a steering wheel. This is a place for the details, the stories, and the joy of the drive.</p><a className="button button-primary" href="/about">GET TO KNOW US <ArrowUpRight size={17} /></a></div>
          <div className="manifesto-stamp">PASSION<br />IN EVERY<br />DETAIL</div>
        </section>

        <section className="content-section arrivals-section">
          <SectionHeading kicker="FRESH OFF THE TRANSPORTER" title="JUST ARRIVED" link="/shop?filter=new" />
          {loading ? <div className="product-grid">{Array.from({ length: 4 }).map((_, i) => <div className="product-skeleton" key={i} />)}</div> : newArrivals.length ? <div className="product-grid">{newArrivals.map(product => <ProductCard product={product} key={product.id} />)}</div> : <EmptyState label="The latest arrivals will roll in here." />}
        </section>

        <section className="brand-section">
          <div className="brand-heading"><span className="eyebrow">THE NAMES THAT DRIVE US</span><h2>BUILT ON <em>LEGENDS.</em></h2></div>
          {loading ? <div className="brand-list"><span>LOADING BRANDS</span></div> : brands.length ? <div className="brand-list">{brands.map(brand => <a href={`/brands/${brand.slug}`} key={brand.id}>{brand.logo_url ? <img src={brand.logo_url} alt={brand.name} loading="lazy" /> : <span>{brand.name}</span>}</a>)}</div> : <EmptyState label="Brand partners will be listed here." />}
        </section>

        <section className="newsletter-section">
          <div><span className="eyebrow">STAY IN THE FAST LANE</span><h2>THE GOOD STUFF.<br /><em>STRAIGHT TO YOU.</em></h2><p>New drops, collection highlights, and updates from the garage.</p></div>
          <form className="newsletter-form" onSubmit={subscribe}><label htmlFor="newsletter-email">YOUR EMAIL ADDRESS</label><div><input id="newsletter-email" name="email" type="email" placeholder="you@example.com" required /><button type="submit" aria-label="Subscribe"><ArrowUpRight /></button></div><small aria-live="polite">{newsletterStatus || "Join the list for new drops and garage updates."}</small></form>
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}