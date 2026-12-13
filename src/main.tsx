import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/manrope'
import './index.css'
import App from './App.tsx'
import { registerDomainIntegrations } from './app/domainIntegrations'
import { installSessionHandlers, restoreSession } from './features/auth/session'

// Wire cross-module event subscriptions (Procurement/Scheduler/Quality -> Finance)
// exactly once, before the app renders. See domainIntegrations.ts for why this
// indirection exists instead of stores importing each other directly.
registerDomainIntegrations()

// Connect the API client and the other tabs to the session, then bring back
// the session the refresh cookie still holds. The routes show a splash until
// it settles, so nothing renders as "signed out" for a split second.
installSessionHandlers()
void restoreSession()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
