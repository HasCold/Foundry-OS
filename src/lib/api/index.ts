/**
 * The one way the app talks to the FoundryOS backend. Feature `api/` modules
 * build on `api`; nothing else calls fetch directly.
 */
export { api, setSessionEndedHandler, type RequestOptions } from './client'
export { API_ERROR, ApiError, hasErrorCode, isApiError, type ApiErrorCode } from './errors'
export { camelFormErrorsOf, formErrorsOf } from './formErrors'
export { announceSignedOut, onSessionRefreshed, onSignedOutElsewhere, refreshAccessToken, type RefreshedSession } from './refresh'
export { tokenStore } from './tokenStore'
export type { MessageResponse, Timestamp } from './types'
