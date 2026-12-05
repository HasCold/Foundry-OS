import { isApiError } from './errors'
import { tokenStore } from './tokenStore'
import { send } from './transport'

/** The parts of POST /auth/refresh's answer the client uses. */
export interface RefreshedSession {
  access_token: string
  /** Seconds the token lives. Used instead of expires_at, so a wrong client clock doesn't matter. */
  expires_in: number
  user: { token: string }
  company: { token: string }
}

type TabMessage = { type: 'refreshed'; session: RefreshedSession; at: number } | { type: 'signed-out' }

const LOCK_NAME = 'foundryos:auth-refresh'
const channel = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel('foundryos:auth')

/** The newest session any tab (this one included) got from a refresh. */
let lastRefresh: { session: RefreshedSession; at: number } | null = null
let inFlight: Promise<RefreshedSession | null> | null = null
const signedOutListeners = new Set<() => void>()
const refreshedListeners = new Set<(session: RefreshedSession) => void>()

function adopt(session: RefreshedSession): void {
  tokenStore.set(session.access_token, Date.now() + session.expires_in * 1000)
  refreshedListeners.forEach((fn) => fn(session))
}

channel?.addEventListener('message', (event: MessageEvent<TabMessage>) => {
  const msg = event.data
  if (msg.type === 'refreshed') {
    lastRefresh = { session: msg.session, at: msg.at }
    adopt(msg.session)
  } else if (msg.type === 'signed-out') {
    lastRefresh = null
    tokenStore.clear()
    signedOutListeners.forEach((fn) => fn())
  }
})

/**
 * Gets a new access token from the HttpOnly refresh cookie. Resolves to null
 * when there is no valid session (the user must sign in).
 *
 * The backend rotates the refresh token on every use and treats a reused one
 * as stolen, revoking the whole session. So refreshes must never overlap:
 * - within a tab, concurrent callers share one request;
 * - across tabs, a Web Lock lets one tab refresh at a time, and the tab that
 *   did shares the result over a BroadcastChannel. A tab that waited for the
 *   lock and finds a refresh newer than its own request uses that one
 *   instead of spending the cookie again.
 */
export function refreshAccessToken(): Promise<RefreshedSession | null> {
  inFlight ??= refreshOnce().finally(() => {
    inFlight = null
  })
  return inFlight
}

async function refreshOnce(): Promise<RefreshedSession | null> {
  const requestedAt = Date.now()

  const run = async (): Promise<RefreshedSession | null> => {
    if (lastRefresh && lastRefresh.at >= requestedAt) {
      return lastRefresh.session // another tab refreshed while this one waited
    }
    try {
      const session = await send<RefreshedSession>('POST', '/auth/refresh')
      const at = Date.now()
      lastRefresh = { session, at }
      adopt(session)
      channel?.postMessage({ type: 'refreshed', session, at } satisfies TabMessage)
      return session
    } catch (err) {
      if (isApiError(err) && err.status === 401) {
        tokenStore.clear()
        return null
      }
      throw err
    }
  }

  return typeof navigator !== 'undefined' && navigator.locks
    ? navigator.locks.request(LOCK_NAME, run)
    : run()
}

/** Tells the other tabs this session ended, so they sign out too. */
export function announceSignedOut(): void {
  lastRefresh = null
  channel?.postMessage({ type: 'signed-out' } satisfies TabMessage)
}

/**
 * Runs fn with every refreshed session, this tab's or another's. The refresh
 * cookie is shared by the whole browser, so it may now belong to someone else
 * (another tab signed in as a different user or company).
 */
export function onSessionRefreshed(fn: (session: RefreshedSession) => void): () => void {
  refreshedListeners.add(fn)
  return () => refreshedListeners.delete(fn)
}

/** Runs fn when another tab signs out. Returns the unsubscribe function. */
export function onSignedOutElsewhere(fn: () => void): () => void {
  signedOutListeners.add(fn)
  return () => signedOutListeners.delete(fn)
}
