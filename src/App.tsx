import { ArrowRight } from 'lucide-react'
import { SiteHeader } from './components/SiteHeader'
import { HeroShowcase } from './components/HeroShowcase'
import { SiteFooter } from './components/SiteFooter'
import { FeaturedProducts, NormalProducts } from './components/FeaturedProducts'
import { NewArrivals } from './components/NewArrivals'
import { OfferBanner } from './components/OfferBanner'
import { useHomeData } from './hooks/useHomeData'

export default function App() {
  const { categories, featured, newArrivals, loading, error, demoMode } = useHomeData()
  const orderedCategories = ['die-cast', 'rc-cars']
    .map(slug => categories.find(category => category.slug === slug))
    .filter((category): category is (typeof categories)[number] => Boolean(category))

  return <div className="app-shell">
    <SiteHeader />
    <main>
      <HeroShowcase />

      <NewArrivals products={newArrivals} loading={loading} error={error} demoMode={demoMode} />

      <FeaturedProducts products={featured} loading={loading} error={error} demoMode={demoMode} />
      <NormalProducts products={featured} loading={loading} error={error} />

      <section className="home-category-grid" aria-label="Shop categories">
        {loading ? <><div className="category-skeleton" /><div className="category-skeleton" /></> : orderedCategories.map(category => {
          const isDieCast = category.slug === 'die-cast'
          return <a className="home-category-card" href={`/category/${category.slug}`} key={category.id}>
            {category.image_url && <img src={category.image_url} alt="" loading="lazy" />}
            <div className="home-category-shade" />
            <div className="home-category-copy">
              <h2>{isDieCast ? 'DIE-CAST' : 'RC CARS'}<em>{isDieCast ? 'MODEL CARS' : 'REMOTE CONTROL'}</em></h2>
              <p>{category.description || (isDieCast ? 'Collector-grade scale models from top global brands.' : 'High-performance RC cars built for speed and control.')}</p>
              <span className="button button-primary">EXPLORE {isDieCast ? 'DIE-CAST' : 'RC CARS'} <ArrowRight size={14}/></span>
            </div>
          </a>
        })}
      </section>

      <OfferBanner />
    </main>
    <SiteFooter />
  </div>
}
