import { useCallback } from 'react'
import { useSessionStore } from '@/features/auth/store/sessionStore'
import type { PermissionAction, ResourceKey } from '../types'

/**
 * The one hook every screen uses to ask "may the signed-in user do this?".
 * Answers from the permissions GET /auth/me returned for this session.
 */
export function usePermissions() {
  const session = useSessionStore((s) => s.session)
  const isSuperUser = session?.company.isSuperUser ?? false

  const can = useCallback(
    (resource: ResourceKey, action: PermissionAction = 'read') =>
      isSuperUser || (session?.permissions.has(`${resource}:${action}`) ?? false),
    [session, isSuperUser],
  )

  return { can, isSuperUser }
}
