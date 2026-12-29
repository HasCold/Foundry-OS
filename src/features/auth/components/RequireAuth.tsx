import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { useSessionStore } from '../store/sessionStore'

/** Shown while the session is restored from the refresh cookie on page load. */
export function SessionSplash() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
    </div>
  )
}

export const CHANGE_PASSWORD_PATH = '/change-password'

/** Gate for the app's routes: signed-out visitors go to /login (or the account-status screen). */
export function RequireAuth() {
  const status = useSessionStore((s) => s.status)
  const block = useSessionStore((s) => s.block)
  const location = useLocation()

  if (status === 'restoring') return <SessionSplash />
  if (status === 'signed-out') {
    return block ? <Navigate to="/account-status" replace /> : <Navigate to="/login" replace state={{ from: location.pathname }} />
  }
  return <Outlet />
}

/**
 * Gate for pages open to everyone that still depend on who is signed in
 * (accepting an invitation signs the current user out): waits for the
 * session to be restored first.
 */
export function SessionReady() {
  const status = useSessionStore((s) => s.status)
  return status === 'restoring' ? <SessionSplash /> : <Outlet />
}

/** Gate for the sign-in screens: a signed-in user goes straight to the app. */
export function RedirectIfAuthed() {
  const status = useSessionStore((s) => s.status)
  const { state } = useLocation() as { state: { from?: string } | null }
  if (status === 'restoring') return <SessionSplash />
  // After signing in, back to the page that sent the visitor to sign in.
  return status === 'signed-in' ? <Navigate to={state?.from ?? '/'} replace /> : <Outlet />
}
