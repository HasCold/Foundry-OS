import { API_BASE_URL, API_PREFIX } from './config'
import { API_ERROR, ApiError } from './errors'

/** Every API response, success or failure, comes wrapped in this envelope. */
interface Envelope<T> {
  api_version: string
  data?: T
  error?: { code: string; message: string; details?: Record<string, string> }
}

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE'

export interface SendOptions {
  body?: unknown
  /** Access token to send as a Bearer credential. */
  token?: string | null
  signal?: AbortSignal
}

/**
 * One HTTP round trip to the API: no auth logic, no retries. It unwraps the
 * envelope and turns every failure — HTTP error, unreachable server, a body
 * that isn't the API's JSON — into an ApiError, so callers deal with exactly
 * one error type.
 */
export async function send<T>(method: HttpMethod, path: string, { body, token, signal }: SendOptions = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  let res: Response
  try {
    res = await fetch(`${API_BASE_URL}${API_PREFIX}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      // The refresh cookie rides on /auth calls; same-origin in development
      // (Vite proxy), cross-origin when VITE_API_URL points elsewhere.
      credentials: 'include',
      signal,
    })
  } catch (err) {
    if (signal?.aborted) throw err
    throw new ApiError(0, API_ERROR.network, "Can't reach FoundryOS. Check your connection and try again.")
  }

  let envelope: Envelope<T> | null = null
  try {
    envelope = (await res.json()) as Envelope<T>
  } catch {
    // Not the API's JSON: a proxy error page, an empty 5xx, …
  }

  if (!res.ok || envelope?.error) {
    const e = envelope?.error
    throw new ApiError(
      res.status,
      e?.code ?? API_ERROR.internal,
      e?.message ?? 'Something went wrong. Please try again.',
      e?.details ?? {},
    )
  }
  return envelope?.data as T
}
