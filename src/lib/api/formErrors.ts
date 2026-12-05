import { isApiError } from './errors'

/**
 * Splits a failed request into what a form shows: per-field messages (the
 * server's validation details, keyed by request field name) and one general
 * message for everything else.
 */
export function formErrorsOf(err: unknown): { fields: Readonly<Record<string, string>>; message: string | null } {
  if (!err) return { fields: {}, message: null }
  if (isApiError(err)) {
    const fields = err.details
    // "validation failed" adds nothing next to the field messages themselves.
    const message = Object.keys(fields).length > 0 ? null : err.message
    return { fields, message }
  }
  return { fields: {}, message: err instanceof Error ? err.message : 'Something went wrong. Please try again.' }
}

/**
 * formErrorsOf for forms whose values use the app's camelCase names: the
 * server keys its details by the request's snake_case field names.
 */
export function camelFormErrorsOf(err: unknown): { fields: Readonly<Record<string, string>>; message: string | null } {
  const { fields, message } = formErrorsOf(err)
  const camel = Object.fromEntries(
    Object.entries(fields).map(([key, msg]) => [key.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase()), msg]),
  )
  return { fields: camel, message }
}
