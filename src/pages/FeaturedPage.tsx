import { SiteHeader } from '../components/SiteHeader'
import { SiteFooter } from '../components/SiteFooter'
import { FeaturedProducts } from '../components/FeaturedProducts'
import { useHomeData } from '../hooks/useHomeData'
import './featured-page.css'

export function FeaturedPage() {
  const { featured, loading, error, demoMode } = useHomeData()
  const featuredOnly = featured.filter(product => product.is_featured)

  return (
    <div className="app-shell">
      <SiteHeader />
      <main className="featured-page">
        <section className="featured-page__intro">
          <span className="featured-page__eyebrow">THE TOY PITSHOP / CURATED COLLECTION</span>
          <h1>FEATURED <em>PRODUCTS.</em></h1>
          <p>Standout models, collector favourites and machines worth a closer look.</p>
        </section>
        <FeaturedProducts
          products={featuredOnly}
          loading={loading}
          error={error}
          demoMode={demoMode}
        />
      </main>
      <SiteFooter />
    </div>
  )
}
