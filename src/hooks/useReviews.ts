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

function safeName(value: string | null | undefined) {
  const parts = (value ?? '').trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return 'Customer'
  return parts.length > 1 ? parts[0] + ' ' + parts[parts.length - 1][0].toUpperCase() + '.' : parts[0]
}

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

        const userIds = [...new Set(items.map(row => row.user_id))]
        const productIds = [...new Set(items.map(row => row.product_id))]
        const [profiles, products, statuses] = await Promise.all([
          supabase.from('profiles').select('id,full_name').in('id', userIds),
          supabase.from('products').select('id,name,slug').in('id', productIds),
          supabase.from('order_statuses').select('id').eq('status_code', 'delivered'),
        ])
        if (profiles.error || products.error || statuses.error) throw profiles.error ?? products.error ?? statuses.error

        let verified = new Set<string>()
        const statusIds = (statuses.data ?? []).map(row => row.id)
        if (statusIds.length) {
          const { data: orders, error: orderError } = await supabase.from('orders')
            .select('id,customer_id').in('customer_id', userIds).in('status_id', statusIds)
          if (orderError) throw orderError
          const orderIds = (orders ?? []).map(row => row.id)
          if (orderIds.length) {
            const { data: lines, error: lineError } = await supabase.from('order_items')
              .select('order_id,product_id').in('order_id', orderIds)
            if (lineError) throw lineError
            const ownerByOrder = new Map((orders ?? []).map(row => [row.id, row.customer_id] as const))
            verified = new Set((lines ?? []).map(line => ownerByOrder.get(line.order_id) + ':' + line.product_id))
          }
        }

        const names = new Map((profiles.data ?? []).map(row => [row.id, row.full_name] as const))
        const productMap = new Map((products.data ?? []).map(row => [row.id, row] as const))
        const normalized: HomeReview[] = items.map(row => {
          const product = productMap.get(row.product_id)
          return {
            id: row.id,
            name: safeName(names.get(row.user_id)),
            rating: Math.max(1, Math.min(5, Number(row.rating) || 1)),
            review: row.review ?? '',
            createdAt: row.created_at,
            productName: product?.name ?? null,
            productSlug: product?.slug ?? null,
            verifiedBuyer: verified.has(row.user_id + ':' + row.product_id),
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
