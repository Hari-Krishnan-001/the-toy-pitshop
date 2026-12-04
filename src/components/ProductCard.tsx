import { ArrowUpRight, Heart } from 'lucide-react'
import type { Product } from '../types/store'

function formatPrice(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(amount)
  } catch {
    return new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(amount)
  }
}

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="product-card">
      <a className="product-image-wrap" href={`/products/${product.slug}`} aria-label={`View ${product.name}`}>
        {product.image_url ? (
          <img src={product.image_url} alt={product.name} loading="lazy" />
        ) : (
          <div className="image-placeholder"><span>IMAGE<br />COMING SOON</span></div>
        )}
        {product.is_new_arrival && <span className="product-tag">NEW ARRIVAL</span>}
        <span className="product-open"><ArrowUpRight size={18} /></span>
      </a>
      <div className="product-info">
        <div className="product-meta"><span>{product.brand?.name ?? product.category?.name ?? 'COLLECTOR SERIES'}</span><Heart size={16} /></div>
        <h3><a href={`/products/${product.slug}`}>{product.name}</a></h3>
        <div className="product-bottom">
          <strong>{formatPrice(product.price, product.currency)}</strong>
          <span className={product.stock_quantity > 0 ? 'stock-available' : 'stock-unavailable'}>
            {product.stock_quantity > 0 ? 'IN STOCK' : 'OUT OF STOCK'}
          </span>
        </div>
      </div>
    </article>
  )
}