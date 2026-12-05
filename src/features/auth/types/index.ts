/** Industries offered on the sign-up form; purely descriptive. */
export const INDUSTRY_TYPES = [
  'Discrete Manufacturing',
  'Process Manufacturing',
  'Automotive & Heavy Equipment',
  'Electronics & Semiconductors',
  'Aerospace & Defense',
  'Consumer Packaged Goods',
  'Other',
] as const

export type IndustryType = (typeof INDUSTRY_TYPES)[number]

export type UserStatus = 'pending_verification' | 'active' | 'disabled'

/** A person, as the app shows them. `id` is the public user token (usr_…). */
export interface UserProfile {
  id: string
  fullName: string
  email: string
  status: UserStatus
  lastLoginAt: string | null
}

/** A company the person belongs to. `id` is the public company token (cmp_…). */
export interface CompanyProfile {
  id: string
  name: string
  industry: string
  /** The company's owner: holds every permission and alone manages access. */
  isSuperUser: boolean
}

export interface SignUpInput {
  fullName: string
  email: string
  password: string
  organizationName: string
  industry: IndustryType
}

export interface LoginInput {
  email: string
  password: string
}

/**
 * Where a correct password leads: straight into the only company the person
 * can enter, or to a picker when there are several.
 */
export type LoginResult =
  | { kind: 'signed-in' }
  | { kind: 'select-company'; ticket: string; companies: CompanyProfile[] }

/** After the email is verified: the company still awaits approval, or the person can sign in. */
export type VerifyEmailNext = 'await-approval' | 'login'

export interface InvitationPreview {
  email: string
  companyName: string
  invitedByName: string
  /** true: accept with the existing account's password; false: choose a name and a password. */
  hasAccount: boolean
}

export interface AcceptInvitationInput {
  code: string
  password: string
  fullName?: string
}

/** Why a signed-in session can't be used, shown on the account-status screen. */
export type AccountBlock = 'pending-approval' | 'suspended' | 'access-removed'
