/** Answer of the endpoints that only confirm an action. */
export interface MessageResponse {
  message: string
}

/** Timestamps arrive as RFC 3339 strings, or null when unset. */
export type Timestamp = string | null
