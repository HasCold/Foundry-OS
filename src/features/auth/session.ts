import {
  API_ERROR,
  announceSignedOut,
  hasErrorCode,
  onSessionRefreshed,
  onSignedOutElsewhere,
  refreshAccessToken,
  setSessionEndedHandler,
  tokenStore,
} from '@/lib/api'
import { queryClient } from '@/lib/queryClient'
import { authApi } from './api/authApi'
import type { SessionDTO } from './api/dto'
import { toCompanyProfile, toUserProfile } from './api/mappers'
import { useSessionStore } from './store/sessionStore'
import type { AccountBlock } from './types'

// The session lifecycle — the only code that changes the session store.
//
//   page load ─► restoreSession: refresh cookie → access token → GET /auth/me
//   sign in   ─► startSession:   session from login → GET /auth/me
//   sign out  ─► signOut:        POST /auth/logout, then clear everything
//
// GET /auth/me supplies the permissions, so every path goes through it.

/** Wires the API client and the other tabs to this module. Call once at startup. */
export function installSessionHandlers(): void {
  setSessionEndedHandler((reason) => clearLocalSession(blockOf(reason)))
  onSignedOutElsewhere(() => clearLocalSession())
  onSessionRefreshed(({ user, company }) => {
    const { session } = useSessionStore.getState()
    if (!session || (session.user.id === user.token && session.company.id === company.token)) return
    // Another tab signed in as someone else: drop this tab's data and follow.
    queryClient.clear()
    loadProfile().catch((err: unknown) => clearLocalSession(blockOf(err)))
  })
}

/** On page load: brings back the session the refresh cookie still holds, if any. */
export async function restoreSession(): Promise<void> {
  try {
    if (!(await refreshAccessToken())) {
      clearLocalSession()
      return
    }
    await loadProfile()
  } catch (err) {
    clearLocalSession(blockOf(err))
  }
}

/** After a successful login (or company pick): adopt the session and load the profile. */
export async function startSession(session: SessionDTO): Promise<void> {
  tokenStore.set(session.access_token, Date.now() + session.expires_in * 1000)
  try {
    await loadProfile()
  } catch (err) {
    clearLocalSession(blockOf(err))
    throw err
  }
}

/** Re-reads the profile and permissions, e.g. after the super user changed something. */
export async function loadProfile(): Promise<void> {
  const me = await authApi.me()
  useSessionStore.getState().setSignedIn({
    user: toUserProfile(me.user),
    company: toCompanyProfile(me.company),
    companies: me.companies.map(toCompanyProfile),
    permissions: new Set(me.permissions),
  })
}

/** Ends the session on the server, in this tab and in every other tab. */
export async function signOut(): Promise<void> {
  try {
    await authApi.logout()
  } catch {
    // Already gone server-side, or unreachable: clearing locally still signs out.
  } finally {
    clearLocalSession()
    announceSignedOut()
  }
}

function clearLocalSession(block: AccountBlock | null = null): void {
  tokenStore.clear()
  queryClient.clear()
  useSessionStore.getState().setSignedOut(block)
}

/** The company-level reason a request was refused, if it was one. */
export function blockOf(err: unknown): AccountBlock | null {
  if (hasErrorCode(err, API_ERROR.companyPendingApproval)) return 'pending-approval'
  if (hasErrorCode(err, API_ERROR.companySuspended)) return 'suspended'
  if (hasErrorCode(err, API_ERROR.companyAccessDenied)) return 'access-removed'
  return null
}
