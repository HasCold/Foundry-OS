import type { Timestamp } from '@/lib/api'

// Wire shapes of the auth endpoints, exactly as the API sends them
// (snake_case, enums as their names). Only api/ modules see these; the rest
// of the app uses the mapped types in ../types.

export type UserStatusDTO = 'USER_STATUS_UNSPECIFIED' | 'USER_STATUS_PENDING_VERIFICATION' | 'USER_STATUS_ACTIVE' | 'USER_STATUS_DISABLED'

export interface UserProfileDTO {
  token: string
  full_name: string
  email: string
  status: UserStatusDTO
  email_verified_at: Timestamp
  last_login_at: Timestamp
}

export interface CompanyProfileDTO {
  token: string
  name: string
  industry: string
  is_super_user: boolean
}

export interface SessionDTO {
  access_token: string
  token_type: string
  expires_in: number
  expires_at: string
  user: UserProfileDTO
  company: CompanyProfileDTO
}

export interface CompanySelectionDTO {
  selection_ticket: string
  expires_in: number
  expires_at: string
  user: UserProfileDTO
  companies: CompanyProfileDTO[]
}

export interface LoginResponseDTO {
  next: 'session' | 'select_company'
  session?: SessionDTO
  company_selection?: CompanySelectionDTO
}

export interface SignUpResponseDTO {
  user: UserProfileDTO
  company: CompanyProfileDTO
  verification_sent_to: string
  code_expires_in: number
}

export interface VerifyEmailResponseDTO {
  next: 'await_approval' | 'login'
  message: string
}

export interface MeResponseDTO {
  user: UserProfileDTO
  company: CompanyProfileDTO
  companies: CompanyProfileDTO[]
  permissions: string[]
}

export interface LookupInvitationResponseDTO {
  email: string
  company_name: string
  invited_by_name: string
  has_account: boolean
}
