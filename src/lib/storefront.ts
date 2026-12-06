export interface CartLine {
  productId: string
  quantity: number
}

const CART_KEY = 'toy-pitshop-cart'
const WISHLIST_KEY = 'toy-pitshop-wishlist'

function readJson<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) as T : fallback
  } catch {
    return fallback
  }
}

export function readCart(): CartLine[] {
  const value = readJson<CartLine[]>(CART_KEY, [])
  return Array.isArray(value) ? value.filter(line => line && typeof line.productId === 'string' && Number.isFinite(line.quantity)) : []
}

export function getCartCount(): number {
  return readCart().reduce((total, line) => total + Math.max(0, line.quantity), 0)
}

export function addToCart(productId: string): void {
  const cart = readCart()
  const existing = cart.find(line => line.productId === productId)
  if (existing) existing.quantity += 1
  else cart.push({ productId, quantity: 1 })
  localStorage.setItem(CART_KEY, JSON.stringify(cart))
  window.dispatchEvent(new CustomEvent('toy-pitshop-cart-updated', { detail: { productId } }))
}

export function readWishlist(): string[] {
  const value = readJson<string[]>(WISHLIST_KEY, [])
  return Array.isArray(value) ? value.filter(item => typeof item === 'string') : []
}

export function toggleWishlist(productId: string): boolean {
  const wishlist = readWishlist()
  const exists = wishlist.includes(productId)
  const next = exists ? wishlist.filter(id => id !== productId) : [...wishlist, productId]
  localStorage.setItem(WISHLIST_KEY, JSON.stringify(next))
  window.dispatchEvent(new CustomEvent('toy-pitshop-wishlist-updated'))
  return !exists
}
