import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { AuthPage } from './components/AuthPage'\nimport { AuthGate } from './components/AuthGate'
import './styles.css'
import './auth.css'

const path = window.location.pathname
const isAuthRoute = path === '/login' || path === '/signup' || path === '/reset-password'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {isAuthRoute ? <AuthPage /> : <AuthGate><App /></AuthGate>}
  </React.StrictMode>,
)
