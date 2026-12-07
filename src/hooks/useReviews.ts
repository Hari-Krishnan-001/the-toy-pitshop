import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export interface HomeReview {
  id: string
  name: string
  rating: number
  review: string
  createdAt: string
  productName: string | null
  productSlug: string | null
  verifiedBuyer: boolean
}
interface ReviewsState {
  reviews: HomeReview[]
  average: number
  count: number
  distribution: Record<number, number>
  loading: boolean
  error: boolean
}
const EMPTY = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
const INITIAL: ReviewsState = { reviews: [], average: 0, count: 0, distribution: EMPTY, loading: true, error: false }

export function useReviews() {
  const [state, setState] = useState<ReviewsState>(INITIAL)
  useEffect(() => {
    let active = true
    async function load() {
      if (!supabase) {
        if (active) setState({ ...INITIAL, loading: false })
        return
      }
      try {
        // Prefer the optional safe public view (no user IDs, emails, or private profile fields).
        const publicView = await supabase.from('product_reviews_public')
          .select('id,display_name,product_id,rating,review,created_at,product_name,product_slug,verified_buyer')
          .order('created_at', { ascending: false })
        if (!publicView.error) {
          const publicRows = publicView.data ?? []
          const distribution = { ...EMPTY }
          let total = 0
          const normalized: HomeReview[] = publicRows.map(row => {
            const rating = Math.max(1, Math.min(5, Number(row.rating) || 1))
            distribution[rating as keyof typeof distribution] += 1
            total += rating
            return {
              id: row.id,
              name: row.display_name || 'Customer',
              rating,
              review: row.review ?? '',
              createdAt: row.created_at,
              productName: row.product_name ?? null,
              productSlug: row.product_slug ?? null,
              verifiedBuyer: row.verified_buyer === true,
            }
          })
          if (active) setState({
            reviews: normalized.slice(0, 6),
            average: normalized.length ? total / normalized.length : 0,
            count: normalized.length,
            distribution,
            loading: false,
            error: false,
          })
          return
        }

        // The existing live schema is product_reviews, not reviews. Only approved records are public.
        const { data: rows, error } = await supabase.from('product_reviews')
          .select('id,user_id,product_id,rating,review,created_at')
          .eq('is_approved', true).order('created_at', { ascending: false })
        if (error) throw error
        const items = rows ?? []
        if (!items.length) {
          if (active) setState({ ...INITIAL, loading: false })
          return
        }

        const productIds = [...new Set(items.map(row => row.product_id))]
        const { data: products, error: productsError } = await supabase.from('products')
          .select('id,name,slug').in('id', productIds)
        if (productsError) throw productsError
        // Without the safe public view, never infer identity or buyer verification from private tables.
        const names = new Map<string, string>()
        const productMap = new Map((products.data ?? []).map(row => [row.id, row] as const))
        const normalized: HomeReview[] = items.map(row => {
          const product = productMap.get(row.product_id)
          return {
            id: row.id,
            name: 'Customer',
            rating: Math.max(1, Math.min(5, Number(row.rating) || 1)),
            review: row.review ?? '',
            createdAt: row.created_at,
            productName: product?.name ?? null,
            productSlug: product?.slug ?? null,
            verifiedBuyer: false,
          }
        })
        const distribution = { ...EMPTY }
        let total = 0
        for (const row of normalized) {
          distribution[row.rating as keyof typeof distribution] += 1
          total += row.rating
        }
        if (active) setState({
          reviews: normalized.slice(0, 6),
          average: total / normalized.length,
          count: normalized.length,
          distribution,
          loading: false,
          error: false,
        })
      } catch (err) {
        console.warn('[Toy Pitshop] Customer reviews unavailable.', err)
        if (active) setState({ ...INITIAL, loading: false, error: true })
      }
    }
    void load()
    return () => { active = false }
  }, [])
  return state
}
