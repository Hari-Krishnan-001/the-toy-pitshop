import { useEffect, useState } from 'react'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import type { Brand, Category, Product } from '../types/store'

interface HomeData {
  categories: Category[]
  featured: Product[]
  newArrivals: Product[]
  brands: Brand[]
  loading: boolean
  error: string | null
  demoMode: boolean
}

const initialState: HomeData = {
  categories: [],
  featured: [],
  newArrivals: [],
  brands: [],
  loading: true,
  error: null,
  demoMode: false,
}

export function useHomeData() {
  const [data, setData] = useState<HomeData>(initialState)

  useEffect(() => {
    let active = true

    async function load() {
      if (!isSupabaseConfigured || !supabase) {
        setData({ ...initialState, loading: false, error: null, demoMode: true })
        return
      }

      const [categoriesResult, featuredResult, arrivalsResult, brandsResult] = await Promise.all([
        supabase.from('categories').select('id,name,slug,description,image_url').eq('is_active', true).order('display_order').limit(6),
        supabase.from('products').select('id,name,slug,short_description,price,currency,image_url,scale,is_limited,is_featured,is_new_arrival,stock_quantity,brand:brands(name),category:categories(name,slug)').eq('is_active', true).eq('status', 'published').is('deleted_at', null).order('is_featured', { ascending: false }).order('created_at', { ascending: false }).limit(32),
        supabase.from('products').select('id,name,slug,short_description,price,currency,image_url,scale,is_limited,is_featured,is_new_arrival,stock_quantity,created_at,brand:brands(name),category:categories(name,slug)').eq('is_active', true).eq('status', 'published').is('deleted_at', null).order('created_at', { ascending: false }).limit(8),
        supabase.from('brands').select('id,name,slug,logo_url').eq('is_active', true).order('name').limit(12),
      ])

      const firstError = categoriesResult.error ?? featuredResult.error ?? arrivalsResult.error ?? brandsResult.error
      if (firstError) console.error('[Toy Pitshop] Homepage catalogue request failed:', firstError)

      if (!active) return
      setData({
        categories: categoriesResult.data ?? [],
        featured: (featuredResult.data ?? []) as unknown as Product[],
        newArrivals: (arrivalsResult.data ?? []) as unknown as Product[],
        brands: brandsResult.data ?? [],
        loading: false,
        error: firstError ? 'Some catalogue details are temporarily unavailable.' : null,
        demoMode: false,
      })
    }

    void load()
    return () => { active = false }
  }, [])

  return data
}