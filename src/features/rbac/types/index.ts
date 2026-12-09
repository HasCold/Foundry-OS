import type { UserProfile } from '@/features/auth/types'
import type { Department } from '@/features/setup/types'

// ---------------------------------------------------------------------------
// Role-based access control, as the backend models it.
//
//   Member ──< Role ──< Permission (resource × action)
//
// The super user creates roles, gives each one actions per module, and
// assigns roles to members; a member's access is the union of their roles.
// Each action stands on its own: write or delete does not bring read. The
// super user holds every permission and alone manages access. The backend
// enforces all of it; the UI only hides what the user can't use.
// ---------------------------------------------------------------------------

/**
 * The modules the code itself refers to (routes, sidebar, <Can>). Labels,
 * grouping and the actions each module supports come from the backend's
 * catalog (GET /v1/permissions/catalog), not from here.
 */
export const RESOURCE_KEYS = [
  'setup.companyProfile',
  'setup.businessDetails',
  'dashboard',
  'bom',
  'scheduler',
  'inventory',
  'quality',
  'procurement',
  'analytics',
  'finance',
] as const

export type ResourceKey = (typeof RESOURCE_KEYS)[number]

export const PERMISSION_ACTIONS = ['read', 'write', 'delete'] as const
export type PermissionAction = (typeof PERMISSION_ACTIONS)[number]

export const ACTION_LABELS: Record<PermissionAction, string> = {
  read: 'Read',
  write: 'Write',
  delete: 'Delete',
}

/** Shown under the matrix headings so each column is unambiguous. */
export const ACTION_HINTS: Record<PermissionAction, string> = {
  read: 'Open and view',
  write: 'Add and edit',
  delete: 'Remove',
}

/** A single grant as the API names it, e.g. `"inventory:write"`. */
export type Permission = `${string}:${PermissionAction}`

/** One securable module from the catalog. */
export interface CatalogResource {
  resource: string
  label: string
  module: string
  actions: PermissionAction[]
}

/** Catalog resources grouped the way the sidebar groups them. */
export interface CatalogModule {
  module: string
  resources: CatalogResource[]
}

export interface Role {
  id: string
  name: string
  description: string
  /** Every action the role grants, e.g. "finance:read". */
  permissions: Permission[]
}

export interface RoleInput {
  name: string
  description: string
  permissions: Permission[]
}

export type MemberStatus = 'active' | 'disabled'

/** A person in the company, as User Administration sees them. `id` is the membership token (mbr_…). */
export interface Member {
  id: string
  user: UserProfile
  isSuperUser: boolean
  status: MemberStatus
  roleIds: string[]
  /** Where they work, one department per place; empty for a super user who hasn't been placed. */
  departments: Department[]
}

export type InvitationStatus = 'pending' | 'accepted' | 'revoked'

export interface Invitation {
  id: string
  email: string
  departments: Department[]
  roleIds: string[]
  status: InvitationStatus
  expiresAt: string
  createdAt: string
}

export interface AddMemberInput {
  email: string
  userName: string
  password: string
  departmentIds: string[]
  roleIds: string[]
}

export interface AddMemberResult {
  member: Member
  /** They already had an account and keep signing in with their own password. */
  existingAccount: boolean
}

export interface InvitationInput {
  email: string
  departmentIds: string[]
  roleIds: string[]
}
