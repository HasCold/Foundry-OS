import type { UserProfileDTO } from '@/features/auth/api/dto'
import type { DepartmentProfileDTO } from '@/features/setup/api/dto'

// Wire shapes of the access-control endpoints (/v1/roles, /v1/members,
// /v1/invitations, /v1/permissions/catalog), as the API sends them.

export interface CatalogResourceDTO {
  resource: string
  label: string
  module: string
  actions: string[]
}

export interface PermissionGrantDTO {
  resource: string
  read: boolean
  write: boolean
  delete: boolean
}

export interface RoleProfileDTO {
  token: string
  name: string
  description: string
  permissions: PermissionGrantDTO[]
}

export type MembershipStatusDTO = 'MEMBERSHIP_STATUS_UNSPECIFIED' | 'MEMBERSHIP_STATUS_ACTIVE' | 'MEMBERSHIP_STATUS_DISABLED'

export interface MemberProfileDTO {
  token: string
  user: UserProfileDTO
  is_super_user: boolean
  status: MembershipStatusDTO
  role_ids: string[]
  departments: DepartmentProfileDTO[]
}

export interface AddMemberResponseDTO {
  member: MemberProfileDTO
  existing_account: boolean
}

export type InvitationStatusDTO =
  | 'INVITATION_STATUS_UNSPECIFIED'
  | 'INVITATION_STATUS_PENDING'
  | 'INVITATION_STATUS_ACCEPTED'
  | 'INVITATION_STATUS_REVOKED'

export interface InvitationProfileDTO {
  token: string
  email: string
  departments: DepartmentProfileDTO[]
  role_ids: string[]
  status: InvitationStatusDTO
  expires_at: string
  created_at: string
}
