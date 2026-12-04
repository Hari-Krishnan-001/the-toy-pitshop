import { useState } from 'react'
import { ArrowUpRight, Heart, ShoppingBag } from 'lucide-react'
import type { Product } from '../types/store'

function formatPrice(amount: number, currency: string) {
  try { return new Intl.NumberFormat('en-IN', { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount) }
  catch { return new Intl.NumberFormat('en-IN').format(amount) }
}

export function ProductCard({ product }: { product: Product }) {
  const [wishlisted, setWishlisted] = useState(false)
  const [added, setAdded] = useState(false)

  function quickAdd() {
    try {
      const existing = JSON.parse(localStorage.getItem('toy-pitshop-cart') || '[]') as Array<{ productId: string; quantity: number }>
      const found = existing.find(item => item.productId === product.id)
      if (found) found.quantity += 1
      else existing.push({ productId: product.id, quantity: 1 })
      localStorage.setItem('toy-pitshop-cart', JSON.stringify(existing))
      window.dispatchEvent(new CustomEvent('toy-pitshop-cart-updated'))
      setAdded(true)
    } catch (error) {
      console.error('[Toy Pitshop] Could not update local cart:', error)
    }
  }

  return (
    <article className="product-card">
      <div className="product-image-wrap">
        <a className="product-image-link" href={`/products/${product.slug}`} aria-label={`View ${product.name}`}>
          {product.image_url ? <img src={product.image_url} alt={product.name} loading="lazy" decoding="async" /> : <div className="image-placeholder"><span>THE PITSHOP<br />COLLECTION</span></div>}
        </a>
        {(product.is_limited || product.is_new_arrival) && <span className="product-tag">{product.is_limited ? 'LIMITED' : 'NEW'}</span>}
        <button className={wishlisted ? 'wishlist-button is-active' : 'wishlist-button'} type="button" onClick={() => setWishlisted(!wishlisted)} aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'} aria-pressed={wishlisted}><Heart size={17} fill={wishlisted ? 'currentColor' : 'none'} /></button>
        <a className="product-open" href={`/products/${product.slug}`} aria-label={`View ${product.name}`}><ArrowUpRight size={18} /></a>
      </div>
      <div className="product-info">
        <div className="product-meta"><span>{product.brand?.name ?? product.category?.name ?? 'COLLECTOR MODEL'}</span><span>{product.scale ?? 'MODEL'}</span></div>
        <h3><a href={`/products/${product.slug}`}>{product.name}</a></h3>
        <p className="product-description">{product.short_description}</p>
        <div className="product-bottom"><strong>{formatPrice(product.price, product.currency)}</strong><span className={product.stock_quantity > 0 ? 'stock-available' : 'stock-unavailable'}>{product.stock_quantity > 0 ? 'IN STOCK' : 'OUT OF STOCK'}</span></div>
        <button className="quick-add-button" type="button" onClick={quickAdd} disabled={product.stock_quantity < 1}><ShoppingBag size={15} /> {added ? 'ADDED TO CART' : 'QUICK ADD'}</button>
      </div>
    </article>
  )
}
