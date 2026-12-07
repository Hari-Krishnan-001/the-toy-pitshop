import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { AuthPage } from './components/AuthPage'
import { AuthGate } from './components/AuthGate'
import { StorefrontSessionGate } from './components/StorefrontSessionGate'
import { OrderAccessPage } from './components/OrderAccessPage'
import { AdminDashboard } from './components/AdminDashboard'
import { FeaturedPage } from './pages/FeaturedPage'
import './styles.css'
import './home-offer-reviews.css'
import './auth.css'

const path = window.location.pathname
const isAuthRoute = path === '/login' || path === '/signup' || path === '/reset-password'
const isAdminRoute = path === '/admin' || path.startsWith('/admin/')
const isOrderRoute = path === '/checkout' || path === '/place-order'
const isFeaturedRoute = path === '/featured'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {isAuthRoute
      ? <AuthPage />
      : <StorefrontSessionGate>
          {isAdminRoute
            ? <AdminDashboard />
            : isOrderRoute
              ? <AuthGate><OrderAccessPage /></AuthGate>
              : isFeaturedRoute
                ? <FeaturedPage />
                : <App />}
        </StorefrontSessionGate>}
  </React.StrictMode>,
)
