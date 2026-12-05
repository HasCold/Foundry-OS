import { toUserProfile } from '@/features/auth/api/mappers'
import { toDepartment } from '@/features/setup/api/mappers'
import { PERMISSION_ACTIONS, type CatalogResource, type Invitation, type Member, type Permission, type PermissionAction, type Role } from '../types'
import type { CatalogResourceDTO, InvitationProfileDTO, InvitationStatusDTO, MemberProfileDTO, PermissionGrantDTO, RoleProfileDTO } from './dto'

const isAction = (a: string): a is PermissionAction => (PERMISSION_ACTIONS as readonly string[]).includes(a)

export function toCatalogResource(dto: CatalogResourceDTO): CatalogResource {
  return { resource: dto.resource, label: dto.label, module: dto.module, actions: dto.actions.filter(isAction) }
}

/** The API sends one grant per module with a flag per action; the UI keeps a flat list of "resource:action". */
export function toPermissions(grants: PermissionGrantDTO[]): Permission[] {
  return grants.flatMap((g) => PERMISSION_ACTIONS.filter((action) => g[action]).map((action) => `${g.resource}:${action}` as Permission))
}

export function fromPermissions(permissions: Permission[]): PermissionGrantDTO[] {
  const byResource = new Map<string, PermissionGrantDTO>()
  for (const p of permissions) {
    const i = p.lastIndexOf(':')
    const resource = p.slice(0, i)
    const action = p.slice(i + 1) as PermissionAction
    const grant = byResource.get(resource) ?? { resource, read: false, write: false, delete: false }
    grant[action] = true
    byResource.set(resource, grant)
  }
  return [...byResource.values()]
}

export function toRole(dto: RoleProfileDTO): Role {
  return { id: dto.token, name: dto.name, description: dto.description, permissions: toPermissions(dto.permissions) }
}

export function toMember(dto: MemberProfileDTO): Member {
  return {
    id: dto.token,
    user: toUserProfile(dto.user),
    isSuperUser: dto.is_super_user,
    status: dto.status === 'MEMBERSHIP_STATUS_DISABLED' ? 'disabled' : 'active',
    roleIds: dto.role_ids,
    department: dto.department ? toDepartment(dto.department) : null,
  }
}

const INVITATION_STATUS: Record<InvitationStatusDTO, Invitation['status']> = {
  INVITATION_STATUS_UNSPECIFIED: 'revoked',
  INVITATION_STATUS_PENDING: 'pending',
  INVITATION_STATUS_ACCEPTED: 'accepted',
  INVITATION_STATUS_REVOKED: 'revoked',
}

export function toInvitation(dto: InvitationProfileDTO): Invitation {
  return {
    id: dto.token,
    email: dto.email,
    department: dto.department ? toDepartment(dto.department) : null,
    roleIds: dto.role_ids,
    status: INVITATION_STATUS[dto.status] ?? 'revoked',
    expiresAt: dto.expires_at,
    createdAt: dto.created_at,
  }
}
