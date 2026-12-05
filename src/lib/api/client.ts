import { API_ERROR, ApiError, SESSION_ENDING_CODES, isApiError } from './errors'
import { refreshAccessToken } from './refresh'
import { tokenStore } from './tokenStore'
import { send, type HttpMethod } from './transport'

export interface RequestOptions {
  body?: unknown
  /**
   * false for the public endpoints (sign-up, login, …): no token is sent and
   * a 401 is the answer itself, not a reason to refresh.
   */
  auth?: boolean
  signal?: AbortSignal
}

let onSessionEnded: ((reason: ApiError) => void) | null = null

/**
 * Registers what happens when an authenticated call finds the session gone:
 * the refresh cookie no longer works, or the person lost access to the
 * company (reason says which). The session store clears itself and the
 * router shows the login page or the account-status screen.
 */
export function setSessionEndedHandler(fn: (reason: ApiError) => void): void {
  onSessionEnded = fn
}

/**
 * Calls the API as the signed-in user. It refreshes the access token ahead
 * of expiry, and on a 401 refreshes once and retries; if that fails too the
 * session has ended.
 */
async function request<T>(method: HttpMethod, path: string, { body, auth = true, signal }: RequestOptions = {}): Promise<T> {
  if (!auth) return send<T>(method, path, { body, signal })

  if (tokenStore.isStale() && !(await refreshOrEnd())) throw sessionGone()

  try {
    return await send<T>(method, path, { body, signal, token: tokenStore.get() })
  } catch (err) {
    if (!isApiError(err)) throw err
    if (SESSION_ENDING_CODES.includes(err.code)) {
      onSessionEnded?.(err)
      throw err
    }
    if (err.status !== 401) throw err

    if (!(await refreshOrEnd(err))) throw err
    try {
      return await send<T>(method, path, { body, signal, token: tokenStore.get() })
    } catch (retryErr) {
      if (isApiError(retryErr) && (retryErr.status === 401 || SESSION_ENDING_CODES.includes(retryErr.code))) {
        onSessionEnded?.(retryErr)
      }
      throw retryErr
    }
  }
}

/**
 * Refreshes the access token; false when the session is gone (the session
 * ended handler has run). A refresh the backend refuses with 403 has already
 * revoked the session server-side (account disabled, company suspended, access
 * removed), so it ends the session here too.
 */
async function refreshOrEnd(cause: ApiError = sessionGone()): Promise<boolean> {
  try {
    if (await refreshAccessToken()) return true
    onSessionEnded?.(cause)
    return false
  } catch (err) {
    if (isApiError(err) && (err.status === 403 || SESSION_ENDING_CODES.includes(err.code))) onSessionEnded?.(err)
    throw err
  }
}

const sessionGone = () => new ApiError(401, API_ERROR.unauthorized, 'Your session has ended. Please sign in again.')

export const api = {
  get: <T>(path: string, options?: Omit<RequestOptions, 'body'>) => request<T>('GET', path, options),
  post: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'body'>) => request<T>('POST', path, { ...options, body }),
  put: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'body'>) => request<T>('PUT', path, { ...options, body }),
  delete: <T>(path: string, options?: Omit<RequestOptions, 'body'>) => request<T>('DELETE', path, options),
}
