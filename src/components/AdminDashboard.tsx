import { useCallback, useEffect, useState } from 'react'
import {
  Activity, ArrowRight, Boxes, CarFront, CheckCircle2, CircleAlert,
  Clock3, Layers3, LogOut, Mail, Package, RefreshCw, ShieldAlert,
  ShieldCheck, Tag,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import './admin-dashboard.css'

type ProductRow = {
  id: string
  name: string
  sku: string | null
  price: number
  stock: number
  images: string[]
  created_at: string
}

type DashboardData = {
  products: number
  categories: number
  brands: number
  subscribers: number
  revenue: number
  ordersToday: number
  pendingOrders: number
  lowStock: ProductRow[]
  recentProducts: ProductRow[]
}

const emptyData: DashboardData = {
  products: 0, categories: 0, brands: 0, subscribers: 0,
  revenue: 0, ordersToday: 0, pendingOrders: 0,
  lowStock: [], recentProducts: [],
}

const money = (value: number) => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: 0,
}).format(value)

const dateLabel = (value: string) => new Intl.DateTimeFormat('en-IN', {
  day: '2-digit', month: 'short', year: 'numeric',
}).format(new Date(value))

export function AdminDashboard() {
  const [checking, setChecking] = useState(true)
  const [authorized, setAuthorized] = useState(false)
  const [email, setEmail] = useState('')
  const [data, setData] = useState<DashboardData>(emptyData)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  const loadDashboard = useCallback(async () => {
    const client = supabase
    if (!client) return
    setLoading(true)
    setError('')
    const [products, categories, brands, subscribers, orders, pendingOrders, paidOrders, lowStock, recentProducts] = await Promise.all([
      client.from('products').select('id', { count: 'exact', head: true }),
      client.from('categories').select('id', { count: 'exact', head: true }),
      client.from('brands').select('id', { count: 'exact', head: true }),
      client.from('subscribers').select('id', { count: 'exact', head: true }),
      client.from('orders').select('id', { count: 'exact', head: true }).gte('created_at', new Date(new Date().setHours(0,0,0,0)).toISOString()),
      client.from('orders').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
      client.from('orders').select('total').eq('payment_status', 'paid').gte('created_at', new Date(Date.now() - 30 * 86400000).toISOString()),
      client.from('products')
        .select('id,name,sku,price,stock,images,created_at')
        .lte('stock', 5).order('stock_quantity', { ascending: true }).limit(6),
      client.from('products')
        .select('id,name,sku,price,stock,images,created_at')
        .order('created_at', { ascending: false }).limit(6),
    ])

    const firstError = products.error || categories.error || brands.error ||
      subscribers.error || orders.error || pendingOrders.error || paidOrders.error || lowStock.error || recentProducts.error
    if (firstError) {
      setError(firstError.message)
      setLoading(false)
      return
    }

    setData({
      products: products.count ?? 0,
      categories: categories.count ?? 0,
      brands: brands.count ?? 0,
      subscribers: subscribers.count ?? 0,
      revenue: (paidOrders.data ?? []).reduce((sum, order) => sum + Number(order.total ?? 0), 0),
      ordersToday: orders.count ?? 0,
      pendingOrders: pendingOrders.count ?? 0,
      lowStock: (lowStock.data ?? []) as ProductRow[],
      recentProducts: (recentProducts.data ?? []) as ProductRow[],
    })
    setLastUpdated(new Date())
    setLoading(false)
  }, [])

  useEffect(() => {
    const client = supabase
    if (!client) {
      setChecking(false)
      setError('Supabase is not configured. Add the project URL and publishable key to the environment.')
      return
    }
    let active = true
    const verify = async () => {
      const { data: sessionData, error: sessionError } = await client.auth.getSession()
      if (!active) return
      if (sessionError || !sessionData.session) {
        window.location.replace('/login?next=%2Fadmin')
        return
      }
      setEmail(sessionData.session.user.email ?? '')
      const { data: isAdmin, error: roleError } = await client.rpc('is_admin')
      if (!active) return
      if (roleError) {
        setError('Admin authorization is not configured yet. Apply the secure admin access migration, then try again.')
        setChecking(false)
        return
      }
      if (!isAdmin) {
        setAuthorized(false)
        setChecking(false)
        return
      }
      setAuthorized(true)
      setChecking(false)
    }
    void verify()
    const { data: listener } = client.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') window.location.replace('/login?next=%2Fadmin')
    })
    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (authorized) void loadDashboard()
  }, [authorized, loadDashboard])

  async function signOut() {
    const client = supabase
    if (!client) return
    await client.auth.signOut()
    window.location.replace('/')
  }

  if (checking) return <main className="admin-screen-state"><span className="admin-spinner" /><p>VERIFYING ADMIN ACCESS</p></main>

  if (!authorized) return (
    <main className="admin-screen-state">
      <div className="admin-state-icon"><ShieldAlert size={26} /></div>
      <span className="admin-eyebrow">THE TOY PITSHOP · RESTRICTED AREA</span>
      <h1>{error ? 'Admin access unavailable' : 'Access restricted'}</h1>
      <p>{error || 'This account is not assigned an administrator role. Contact the store owner if you believe this is a mistake.'}</p>
      <div className="admin-state-actions">
        <a className="admin-primary-button" href="/">BACK TO STOREFRONT <ArrowRight size={15} /></a>
        {supabase && <button className="admin-secondary-button" onClick={() => void signOut()}>SIGN OUT <LogOut size={15} /></button>}
      </div>
    </main>
  )

  const stats = [
    { label: 'Total revenue', value: money(data.revenue), icon: Activity, note: 'Paid orders · last 30 days' },
    { label: 'Orders today', value: data.ordersToday, icon: Package, note: 'Orders received today' },
    { label: 'Total products', value: data.products, icon: CarFront, note: 'All catalogue items' },
    { label: 'Low stock', value: data.lowStock.length, icon: Boxes, note: 'At or below 5 units' },
    { label: 'Subscribers', value: data.subscribers, icon: Mail, note: 'Newsletter audience' },
    { label: 'Pending orders', value: data.pendingOrders, icon: Clock3, note: 'Awaiting confirmation' },
  ]

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <a className="admin-brand" href="/" aria-label="The Toy Pitshop storefront">
          <span className="admin-brand-mark"><CarFront size={23} /></span>
          <span><b>THE TOY PITSHOP</b><small>CONTROL CENTRE</small></span>
        </a>
        <div className="admin-sidebar-label">WORKSPACE</div>
        <a className="admin-nav-item active" href="/admin"><Activity size={17} /> Overview <span /></a>
        <div className="admin-sidebar-bottom">
          <div className="admin-secure-note"><ShieldCheck size={17} /><span><b>Protected workspace</b><small>Admin-only access</small></span></div>
          <button className="admin-logout" onClick={() => void signOut()}><LogOut size={17} /> Sign out</button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div className="admin-breadcrumb">WORKSPACE <span>/</span> <b>OVERVIEW</b></div>
          <div className="admin-topbar-right">
            <span className="admin-live-indicator"><i /> ADMIN VERIFIED</span>
            <div className="admin-user"><span className="admin-avatar">{(email[0] || 'A').toUpperCase()}</span><span><b>Administrator</b><small>{email}</small></span></div>
          </div>
        </header>

        <section className="admin-content">
          <div className="admin-welcome">
            <div><span className="admin-eyebrow">STORE OPERATIONS</span><h1>Dashboard<span>.</span></h1><p>Here’s what’s happening across your store today.</p></div>
            <button className="admin-refresh" onClick={() => void loadDashboard()} disabled={loading}><RefreshCw size={15} className={loading ? 'is-spinning' : ''} /> {loading ? 'UPDATING' : 'REFRESH DATA'}</button>
          </div>

          {error && <div className="admin-inline-error" role="alert"><CircleAlert size={17} /><span>{error}</span></div>}

          <div className="admin-stats-grid">
            {stats.map((stat, index) => {
              const Icon = stat.icon
              return <article className="admin-stat-card" key={stat.label}>
                <div className="admin-stat-top"><span>{stat.label}</span><i><Icon size={18} /></i></div>
                <strong>{loading ? '—' : typeof stat.value === 'number' ? stat.value.toLocaleString('en-IN') : stat.value}</strong>
                <small><span className="admin-stat-dot" />{stat.note}</small>
                <div className="admin-stat-index">0{index + 1}</div>
              </article>
            })}
          </div>

          <div className="admin-section-heading"><div><span className="admin-eyebrow">INVENTORY HEALTH</span><h2>Stock attention</h2></div><span className="admin-section-caption">LOW-STOCK THRESHOLD</span></div>
          <section className="admin-panel">
            <div className="admin-panel-heading"><div><Boxes size={18} /><b>Low stock products</b></div><span className="admin-count-pill">{data.lowStock.length} ITEMS</span></div>
            {loading ? <div className="admin-table-state">Loading inventory…</div> : data.lowStock.length === 0 ? (
              <div className="admin-empty"><CheckCircle2 size={21} /><div><b>Inventory looks healthy</b><p>No products are currently at or below their low-stock limit.</p></div></div>
            ) : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>PRODUCT</th><th>SKU</th><th>PRICE</th><th>AVAILABLE</th><th>STATUS</th></tr></thead><tbody>
              {data.lowStock.map(product => <tr key={product.id}><td><div className="admin-product-cell">{product.images?.[0] ? <img src={product.images[0]} alt="" /> : <span className="admin-product-placeholder"><Package size={17} /></span>}<b>{product.name}</b></div></td><td>{product.sku || '—'}</td><td>{money(Number(product.price))}</td><td><b>{product.stock}</b></td><td><span className={product.stock_quantity === 0 ? 'admin-stock-badge out' : 'admin-stock-badge low'}>{product.stock_quantity === 0 ? 'OUT OF STOCK' : 'LOW STOCK'}</span></td></tr>)}
            </tbody></table></div>}
          </section>

          <div className="admin-section-heading admin-recent-heading"><div><span className="admin-eyebrow">CATALOGUE ACTIVITY</span><h2>Recently added</h2></div><span className="admin-section-caption">LATEST 6 PRODUCTS</span></div>
          <section className="admin-panel">
            <div className="admin-panel-heading"><div><Clock3 size={18} /><b>Latest catalogue updates</b></div><span className="admin-count-pill">LIVE DATA</span></div>
            {loading ? <div className="admin-table-state">Loading products…</div> : data.recentProducts.length === 0 ? (
              <div className="admin-empty"><Package size={21} /><div><b>Your catalogue is ready for its first product</b><p>New products will appear here as they are added.</p></div></div>
            ) : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>PRODUCT</th><th>SKU</th><th>PRICE</th><th>STOCK</th><th>ADDED</th></tr></thead><tbody>
              {data.recentProducts.map(product => <tr key={product.id}><td><div className="admin-product-cell">{product.image_url ? <img src={product.image_url} alt="" /> : <span className="admin-product-placeholder"><Package size={17} /></span>}<b>{product.name}</b></div></td><td>{product.sku || '—'}</td><td>{money(Number(product.price))}</td><td>{product.stock_quantity}</td><td>{dateLabel(product.created_at)}</td></tr>)}
            </tbody></table></div>}
          </section>

          <footer className="admin-footer"><span>THE TOY PITSHOP <i>·</i> ADMIN CONSOLE</span><span>{lastUpdated ? <>LAST SYNCED {lastUpdated.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</> : 'WAITING FOR DATA'} <CheckCircle2 size={13} /></span></footer>
        </section>
      </main>
    </div>
  )
}
