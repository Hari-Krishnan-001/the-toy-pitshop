export interface Category {
  id: string
  name: string
  slug: string
  description: string | null
  image_url: string | null
}

export interface Brand {
  id: string
  name: string
  slug: string
  logo_url: string | null
}

export interface Product {
  id: string
  name: string
  slug: string
  short_description: string | null
  price: number
  currency: string
  image_url: string | null
  scale: string | null
  is_limited: boolean
  is_featured: boolean
  is_new_arrival: boolean
  created_at?: string
  stock_quantity: number
  brand: Pick<Brand, 'name'> | null
  category: Pick<Category, 'name' | 'slug'> | null
}