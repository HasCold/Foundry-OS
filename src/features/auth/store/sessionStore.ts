import { create } from 'zustand'
import type { AccountBlock, CompanyProfile, UserProfile } from '../types'

export type SessionStatus = 'restoring' | 'signed-in' | 'signed-out'

export interface SignedInSession {
  user: UserProfile
  company: CompanyProfile
  /** Every company the person can enter (for display; switching means signing in again). */
  companies: CompanyProfile[]
  /** "resource:action" strings from GET /auth/me; every one for the super user. */
  permissions: ReadonlySet<string>
}

interface SessionState {
  status: SessionStatus
  session: SignedInSession | null
  /** Set when the session ended because the company can't be entered. */
  block: AccountBlock | null
  setSignedIn: (session: SignedInSession) => void
  setSignedOut: (block?: AccountBlock | null) => void
}

/**
 * Who is signed in, into which company, and what they may do. Server data
 * (organizations, members, …) lives in TanStack Query, not here; this store
 * only holds the session itself. Change it through features/auth/session.ts.
 */
export const useSessionStore = create<SessionState>((set) => ({
  status: 'restoring',
  session: null,
  block: null,
  setSignedIn: (session) => set({ status: 'signed-in', session, block: null }),
  setSignedOut: (block = null) => set({ status: 'signed-out', session: null, block }),
}))
