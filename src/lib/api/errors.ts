/**
 * Error codes the FoundryOS API answers with (`error.code` in the response
 * envelope). Match on these, never on the human-readable message.
 */
export const API_ERROR = {
  badRequest: 'error.bad_request',
  unauthorized: 'error.unauthorized_access',
  forbidden: 'error.forbidden_access',
  notFound: 'error.resource_not_found',
  conflict: 'error.resource_conflict',
  locked: 'error.resource_locked',
  tooManyRequests: 'error.too_many_requests',
  internal: 'error.internal_server_error',
  companyPendingApproval: 'error.company_pending_approval',
  companySuspended: 'error.company_suspended',
  emailNotVerified: 'error.email_not_verified',
  companyAccessDenied: 'error.company_access_denied',
  emailPendingVerification: 'error.email_pending_verification',
  network: 'error.network',
} as const

/**
 * Codes that mean the session itself can't be used any more (not just one
 * action): the person was removed from the company, or the company can't be
 * entered. Any authenticated request answered with one of these signs out.
 */
const SESSION_ENDING_CODES: readonly string[] = [
  API_ERROR.companyAccessDenied,
  API_ERROR.companyPendingApproval,
  API_ERROR.companySuspended,
]

export type ApiErrorCode = (typeof API_ERROR)[keyof typeof API_ERROR] | (string & {})

/**
 * A failed API call. `message` is safe to show to the user as is; `details`
 * maps request fields to what is wrong with them (validation errors), so
 * forms can show them next to the right input.
 */
export class ApiError extends Error {
  readonly status: number
  readonly code: ApiErrorCode
  readonly details: Readonly<Record<string, string>>

  constructor(status: number, code: ApiErrorCode, message: string, details: Record<string, string> = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }

  is(code: ApiErrorCode): boolean {
    return this.code === code
  }

  /** The problem with one request field, if the server reported one. */
  fieldError(field: string): string | undefined {
    return this.details[field]
  }
}

export function isApiError(err: unknown): err is ApiError {
  return err instanceof ApiError
}

/** True when err is an ApiError with one of the given codes. */
export function hasErrorCode(err: unknown, ...codes: ApiErrorCode[]): err is ApiError {
  return isApiError(err) && codes.includes(err.code)
}

export function isSessionEnding(err: unknown): err is ApiError {
  return isApiError(err) && SESSION_ENDING_CODES.includes(err.code)
}
