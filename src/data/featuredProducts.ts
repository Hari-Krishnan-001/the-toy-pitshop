import type { Product } from '../types/store'

export type FeaturedBadge = 'NEW' | 'SALE' | 'LIMITED' | 'OUT OF STOCK'

export interface FeaturedProduct {
  id: string
  slug: string
  name: string
  brand: string
  category: 'DIE-CAST' | 'RC'
  scale: string | null
  price: number
  oldPrice: number | null
  currency: string
  image: string | null
  hoverImage: string | null
  badge: FeaturedBadge | null
  discountPercent: number | null
  rating: number | null
  inStock: boolean
  isNew: boolean
}

export function mapFeaturedProduct(product: Product): FeaturedProduct {
  const inStock = product.stock_quantity > 0
  const badge: FeaturedBadge | null = !inStock
    ? 'OUT OF STOCK'
    : product.is_limited
      ? 'LIMITED'
      : product.is_new_arrival
        ? 'NEW'
        : null

  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    brand: product.brand?.name ?? 'THE TOY PITSHOP',
    category: product.category?.slug === 'rc-cars' ? 'RC' : 'DIE-CAST',
    scale: product.scale,
    price: product.price,
    oldPrice: null,
    currency: product.currency || 'INR',
    image: product.image_url,
    hoverImage: null,
    badge,
    discountPercent: null,
    rating: null,
    inStock,
    isNew: product.is_new_arrival,
  }
}

// Local preview catalogue used only when Supabase is not configured.
// Replace these records with API-backed products when connecting a live catalogue.
export const featuredProductSamples: FeaturedProduct[] = [
  { id: 'sample-01', slug: 'street-racer-64', name: 'Street Racer GT Edition', brand: 'HOT WHEELS', category: 'DIE-CAST', scale: '1:64', price: 499, oldPrice: null, currency: 'INR', image: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=900&q=85', hoverImage: null, badge: 'NEW', discountPercent: null, rating: 4.8, inStock: true, isNew: true },
  { id: 'sample-02', slug: 'classic-coupe-64', name: 'Classic Coupe Collector Series', brand: 'MAJORETTE', category: 'DIE-CAST', scale: '1:64', price: 699, oldPrice: 849, currency: 'INR', image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=85', hoverImage: null, badge: 'SALE', discountPercent: 18, rating: 4.7, inStock: true, isNew: false },
  { id: 'sample-03', slug: 'track-edition-18', name: 'Track Edition Performance Model', brand: 'BBURAGO', category: 'DIE-CAST', scale: '1:18', price: 2499, oldPrice: null, currency: 'INR', image: 'https://images.unsplash.com/photo-1544829099-b9a0c07fad1a?auto=format&fit=crop&w=900&q=85', hoverImage: null, badge: 'LIMITED', discountPercent: null, rating: 4.9, inStock: true, isNew: false },
  { id: 'sample-04', slug: 'supercar-24', name: 'Modern Supercar Display Model', brand: 'MAISTO', category: 'DIE-CAST', scale: '1:24', price: 1299, oldPrice: null, currency: 'INR', image: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=900&q=85', hoverImage: null, badge: null, discountPercent: null, rating: 4.6, inStock: true, isNew: false },
  { id: 'sample-05', slug: 'trail-runner-110', name: 'Trail Runner 4WD RC', brand: 'TRAXXAS', category: 'RC', scale: '1:10', price: 18999, oldPrice: null, currency: 'INR', image: 'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=900&q=85', hoverImage: null, badge: 'NEW', discountPercent: null, rating: 4.9, inStock: true, isNew: true },
  { id: 'sample-06', slug: 'rally-chassis-110', name: 'Rally Chassis Sport RC', brand: 'TAMIYA', category: 'RC', scale: '1:10', price: 14999, oldPrice: 16999, currency: 'INR', image: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=900&q=85', hoverImage: null, badge: 'SALE', discountPercent: 12, rating: 4.8, inStock: true, isNew: false },
  { id: 'sample-07', slug: 'limited-hypercar-18', name: 'Hypercar Limited Run', brand: 'BBURAGO', category: 'DIE-CAST', scale: '1:18', price: 3299, oldPrice: null, currency: 'INR', image: 'https://images.unsplash.com/photo-1503736166353-9e3b4a5a7a1f?auto=format&fit=crop&w=900&q=85', hoverImage: null, badge: 'OUT OF STOCK', discountPercent: null, rating: 4.9, inStock: false, isNew: false },
  { id: 'sample-08', slug: 'drift-machine-116', name: 'Drift Machine Brushless RC', brand: 'HOBBY GRADE', category: 'RC', scale: '1:16', price: 8999, oldPrice: null, currency: 'INR', image: 'https://images.unsplash.com/photo-1493238792000-8113da705763?auto=format&fit=crop&w=900&q=85', hoverImage: null, badge: null, discountPercent: null, rating: 4.5, inStock: true, isNew: false },
]
