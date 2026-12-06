import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { AuthPage } from './components/AuthPage'
import { AuthGate } from './components/AuthGate'
import { OrderAccessPage } from './components/OrderAccessPage'
import { AdminDashboard } from './components/AdminDashboard'
import './styles.css'
import './auth.css'

const path = window.location.pathname
const isAuthRoute = path === '/login' || path === '/signup' || path === '/reset-password'
const isAdminRoute = path === '/admin' || path.startsWith('/admin/')
// Public catalogue routes stay open; only order submission requires an account.
const isOrderRoute = path === '/checkout' || path === '/place-order'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {isAuthRoute
      ? <AuthPage />
      : isAdminRoute
        ? <AdminDashboard />
        : isOrderRoute
          ? <AuthGate><OrderAccessPage /></AuthGate>
          : <App />}
  </React.StrictMode>,
)
