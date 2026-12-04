import { useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, BadgeCheck, CreditCard, Mail, PackageCheck, ShieldCheck, Truck, Zap } from 'lucide-react'
import { supabase } from './lib/supabase'
import { SiteHeader } from './components/SiteHeader'
import { SiteFooter } from './components/SiteFooter'
import { ProductCard } from './components/ProductCard'
import { useHomeData } from './hooks/useHomeData'

function SectionHeading({ title, link }: { title: string; link?: string }) {
  return <div className="section-heading"><h2>{title}</h2>{link && <a className="text-link" href={link}>VIEW ALL <ArrowUpRight size={15} /></a>}</div>
}
function EmptyState({ label }: { label: string }) {
  return <div className="empty-state"><span className="empty-icon">✳</span><p>{label}</p><small>New additions will appear here when published.</small></div>
}
export default function App() {
  const { categories, featured, newArrivals, brands, loading, error } = useHomeData()
  const [activeFilter, setActiveFilter] = useState('All')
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
  return <div className="app-shell">
    <SiteHeader />
    <main>
      <section className="hero hero-showcase">
        <video className="hero-video" autoPlay muted loop playsInline preload="metadata" aria-label="The Toy Pitshop homepage automotive showcase">
          <source src="/assets/Homepage%20video.mp4" type="video/mp4" />
        </video>
        <div className="hero-video-shade" />
        <div className="hero-showcase-copy">
          <span className="hero-kicker">DIE-CAST&nbsp; · &nbsp;RC CARS&nbsp; · &nbsp;COLLECTIBLES</span>
          <h1>FUEL YOUR<br /><em>COLLECTION</em></h1>
          <p>Premium die-cast models and high-performance RC cars for collectors, enthusiasts and racers.</p>
          <div className="hero-actions">
            <a className="button button-primary" href="/category/die-cast">SHOP DIE-CAST <ArrowRight size={16} /></a>
            <a className="button button-ghost" href="/category/rc-cars">◉ &nbsp; SHOP RC CARS <ArrowRight size={16} /></a>
          </div>
        </div>
        <div className="hero-video-caption"><span>THE TOY PITSHOP</span><span>BUILT FOR THE LOVE OF MACHINES</span></div>
      </section>

      <section className="home-category-grid" aria-label="Shop categories">
        {loading ? <><div className="category-skeleton" /><div className="category-skeleton" /></> : categories.slice(0,2).map((category,index)=><a className="home-category-card" href={`/category/${category.slug}`} key={category.id}>
          {category.image_url && <img src={category.image_url} alt="" loading="lazy" />}
          <div className="home-category-shade" /><div className="home-category-copy"><h2>{index===0?'DIE-CAST':'RC CARS'}<em>{index===0?'MODEL CARS':'REMOTE CONTROL'}</em></h2><p>{category.description || (index===0?'Collector-grade scale models from top global brands.':'High-performance RC cars built for speed and control.')}</p><span className="button button-primary">EXPLORE {index===0?'DIE-CAST':'RC CARS'} <ArrowRight size={14}/></span></div>
        </a>)}
      </section>

      <section className="home-section home-featured">
        <SectionHeading title="▰ FEATURED PRODUCTS" link="/shop?filter=featured" />
        <div className="filter-chips">{['All','Die-Cast','RC','New'].map(filter=><button key={filter} type="button" className={activeFilter===filter?'active':''} onClick={()=>setActiveFilter(filter)}>{filter}</button>)}</div>
        {error && <p className="inline-notice">{error}</p>}
        {loading?<div className="product-grid">{Array.from({length:6}).map((_,i)=><div className="product-skeleton" key={i}/>)}</div>:visibleFeatured.length?<div className="product-grid home-product-grid">{visibleFeatured.map(product=><ProductCard product={product} key={product.id}/>)}</div>:<EmptyState label="Featured products will appear here."/>}
      </section>

      <section className="home-section home-brands">
        <SectionHeading title="▰ SHOP BY BRAND" link="/brands"/>
        {loading?<div className="brand-list"><span>LOADING BRANDS</span></div>:brands.length?<div className="brand-list">{brands.map(brand=><a href={`/brands/${brand.slug}`} key={brand.id}>{brand.logo_url?<img src={brand.logo_url} alt={brand.name} loading="lazy"/>:<span>{brand.name}</span>}</a>)}</div>:<EmptyState label="Brand partners will be listed here."/>}
      </section>

      <section className="home-benefits">
        <SectionHeading title="▰ WHY THE TOY PITSHOP"/>
        <div className="benefit-grid">
          <div><BadgeCheck/><span><b>Authentic Products</b><small>Genuine and original models from trusted brands.</small></span></div>
          <div><Truck/><span><b>Fast Delivery</b><small>Careful shipping with safe and secure packaging.</small></span></div>
          <div><CreditCard/><span><b>Secure Payment</b><small>Multiple payment options with complete security.</small></span></div>
          <div><PackageCheck/><span><b>Easy Returns</b><small>Hassle-free support for your orders.</small></span></div>
        </div>
      </section>

      <section className="home-section home-arrivals">
        <SectionHeading title="▰ NEW ARRIVALS" link="/shop?filter=new"/>
        {loading?<div className="product-grid">{Array.from({length:8}).map((_,i)=><div className="product-skeleton" key={i}/>)}</div>:newArrivals.length?<div className="product-grid home-product-grid">{newArrivals.map(product=><ProductCard product={product} key={product.id}/>)}</div>:<EmptyState label="New arrivals will appear here."/>}
      </section>

      <section className="offer-banner">
        <div className="offer-checker" />
        <div className="offer-copy"><span>LIMITED TIME OFFER</span><h2>UP TO <em>20% OFF</em></h2><p>ON SELECT DIE-CAST & RC CARS</p></div>
        <div className="offer-car-mark">PIT<br/>LANE</div>
        <a href="/shop" className="button button-primary">SHOP THE COLLECTION <ArrowRight size={15}/></a>
      </section>

      <section className="home-reviews">
        <SectionHeading title="▰ CUSTOMER REVIEWS"/>
        <div className="review-grid">
          <article><div className="review-person"><span>R</span><b>Collector community</b></div><div className="review-stars">★★★★★</div><p>Discover detailed die-cast models and RC cars made for enthusiasts and collectors.</p><small>THE TOY PITSHOP</small></article>
          <article><div className="review-person"><span>A</span><b>Model enthusiasts</b></div><div className="review-stars">★★★★★</div><p>Explore a growing collection of iconic machines, scale models and hobby favourites.</p><small>THE TOY PITSHOP</small></article>
          <article><div className="review-person"><span>M</span><b>RC fans</b></div><div className="review-stars">★★★★★</div><p>Find your next favourite model and bring a little more excitement to your collection.</p><small>THE TOY PITSHOP</small></article>
        </div>
      </section>

      <section className="newsletter-section">
        <div className="newsletter-title"><Mail/><div><h2>STAY IN THE <em>PIT LANE</em></h2><p>Get updates on new arrivals, exclusive deals and special offers.</p></div></div>
        <form className="newsletter-form" onSubmit={subscribe}><div><input name="email" type="email" placeholder="Enter your email address" required/><button type="submit" aria-label="Subscribe"><ArrowRight/></button></div><small aria-live="polite">{newsletterStatus}</small></form>
      </section>
    </main>
    <SiteFooter />
  </div>
}
