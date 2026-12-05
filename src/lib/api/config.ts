/**
 * Where the API lives. Empty in development, where Vite proxies /v1 to the
 * local backend (vite.config.ts): the browser then sees a single origin, so
 * the HttpOnly refresh cookie works without any CORS setup.
 */
export const API_BASE_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')

/** Every endpoint lives under this version prefix. */
export const API_PREFIX = '/v1'

/** Refresh the access token this long before it expires, not after. */
export const ACCESS_TOKEN_REFRESH_MARGIN_MS = 30_000
