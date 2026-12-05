import { useSessionStore } from '@/features/auth/store/sessionStore'
import type { PermissionAction, ResourceKey } from '../types'

/** Non-reactive permission check against the current session, for code outside React. */
export function hasPermission(resource: ResourceKey, action: PermissionAction = 'read'): boolean {
  const session = useSessionStore.getState().session
  if (!session) return false
  return session.company.isSuperUser || session.permissions.has(`${resource}:${action}`)
}

/**
 * Guard for the modules that still run on in-memory mock data (inventory,
 * BOM, finance, …): they have no server yet to refuse a write, so they check
 * the signed-in user's real permissions here. Modules backed by the API
 * don't call this — the server enforces access and answers 403.
 */
export function authorize(resource: ResourceKey, action: PermissionAction): void {
  if (!hasPermission(resource, action)) throw new Error("You don't have permission to do that.")
}
