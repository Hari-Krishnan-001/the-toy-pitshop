import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { AuthPage } from './components/AuthPage'
import { AuthGate } from './components/AuthGate'
import { OrderAccessPage } from './components/OrderAccessPage'
import './styles.css'
import './auth.css'

const path = window.location.pathname
const isAuthRoute = path === '/login' || path === '/signup' || path === '/reset-password'
// Public catalogue routes stay open; only order submission requires an account.
const isOrderRoute = path === '/checkout' || path === '/place-order'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {isAuthRoute
      ? <AuthPage />
      : isOrderRoute
        ? <AuthGate><OrderAccessPage /></AuthGate>
        : <App />}
  </React.StrictMode>,
)
