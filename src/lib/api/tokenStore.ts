import { ACCESS_TOKEN_REFRESH_MARGIN_MS } from './config'

/**
 * The short-lived access token, kept in memory only — never in localStorage,
 * where any injected script could read it. The long-lived credential is the
 * refresh cookie, which is HttpOnly and invisible to JavaScript; a page load
 * gets a fresh access token from it (see refresh.ts).
 */
interface AccessToken {
  value: string
  expiresAt: number // epoch ms
}

let current: AccessToken | null = null

export const tokenStore = {
  get(): string | null {
    return current?.value ?? null
  },

  set(value: string, expiresAt: string | number): void {
    current = { value, expiresAt: typeof expiresAt === 'number' ? expiresAt : Date.parse(expiresAt) }
  },

  clear(): void {
    current = null
  },

  /** True when there is no token, or it expires within the refresh margin. */
  isStale(now = Date.now()): boolean {
    return !current || current.expiresAt - now <= ACCESS_TOKEN_REFRESH_MARGIN_MS
  },
}
