import { isApiError } from './errors'

/**
 * Splits a failed request into what a form shows: per-field messages and one
 * general message for everything else. The server keys its details by the
 * request's snake_case field names; forms get them in camelCase.
 */
export function formErrorsOf(err: unknown): { fields: Readonly<Record<string, string>>; message: string | null } {
  if (!err) return { fields: {}, message: null }
  if (isApiError(err)) {
    const fields = Object.fromEntries(Object.entries(err.details).map(([key, msg]) => [toCamelCase(key), msg]))
    // "validation failed" adds nothing next to the field messages themselves.
    const message = Object.keys(fields).length > 0 ? null : err.message
    return { fields, message }
  }
  return { fields: {}, message: err instanceof Error ? err.message : 'Something went wrong. Please try again.' }
}


const toCamelCase = (key: string) => key.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase())
