import { api, type MessageResponse } from '@/lib/api'
import type { SignedInSession } from '../store/sessionStore'
import type { AcceptInvitationInput, CompanyProfile, InvitationPreview, LoginInput, SignUpInput, UserProfile, VerifyEmailNext } from '../types'
import type {
  LoginResponseDTO,
  LookupInvitationResponseDTO,
  MeResponseDTO,
  SessionDTO,
  SignUpResponseDTO,
  UserProfileDTO,
  VerifyEmailResponseDTO,
} from './dto'
import { toCompanyProfile, toUserProfile } from './mappers'

/** A correct password either opens a session or asks which company to enter. */
export type LoginAnswer =
  | { kind: 'session'; session: SessionDTO }
  | { kind: 'select-company'; ticket: string; companies: CompanyProfile[] }

/** The public endpoints don't carry a session: `auth: false`. */
const PUBLIC = { auth: false } as const

export const authApi = {
  signUp: (input: SignUpInput) =>
    api.post<SignUpResponseDTO>(
      '/auth/signup',
      {
        organization_name: input.organizationName,
        industry: input.industry,
        user_name: input.userName,
        email: input.email,
        password: input.password,
      },
      PUBLIC,
    ),

  verifyEmail: async (email: string, code: string): Promise<VerifyEmailNext> => {
    const res = await api.post<VerifyEmailResponseDTO>('/auth/verify-email', { email, code }, PUBLIC)
    return res.next === 'await_approval' ? 'await-approval' : 'login'
  },

  resendVerification: (email: string) => api.post<MessageResponse>('/auth/verify-email/resend', { email }, PUBLIC),

  login: async (input: LoginInput): Promise<LoginAnswer> => {
    const res = await api.post<LoginResponseDTO>('/auth/login', input, PUBLIC)
    if (res.next === 'session' && res.session) return { kind: 'session', session: res.session }
    const selection = res.company_selection
    if (!selection) throw new Error('The sign-in answer had neither a session nor a company choice.')
    return { kind: 'select-company', ticket: selection.selection_ticket, companies: selection.companies.map(toCompanyProfile) }
  },

  selectCompany: (ticket: string, companyId: string) =>
    api.post<SessionDTO>('/auth/login/select-company', { selection_ticket: ticket, company_id: companyId }, PUBLIC),

  /** Ends the session server-side (the refresh cookie travels with it). */
  logout: () => api.post<MessageResponse>('/auth/logout', undefined, PUBLIC),

  me: async (): Promise<SignedInSession> => {
    const me = await api.get<MeResponseDTO>('/auth/me')
    return {
      user: toUserProfile(me.user),
      company: toCompanyProfile(me.company),
      companies: me.companies.map(toCompanyProfile),
      permissions: new Set(me.permissions),
    }
  },

  updateProfile: async (userName: string): Promise<UserProfile> =>
    toUserProfile(await api.put<UserProfileDTO>('/auth/me', { user_name: userName })),

  changePassword: (currentPassword: string, newPassword: string) =>
    api.post<MessageResponse>('/auth/password/change', { current_password: currentPassword, new_password: newPassword }),

  forgotPassword: (email: string) => api.post<MessageResponse>('/auth/password/forgot', { email }, PUBLIC),

  resetPassword: (email: string, code: string, newPassword: string) =>
    api.post<MessageResponse>('/auth/password/reset', { email, code, new_password: newPassword }, PUBLIC),

  lookupInvitation: async (code: string): Promise<InvitationPreview> => {
    const res = await api.post<LookupInvitationResponseDTO>('/auth/invitations/lookup', { code }, PUBLIC)
    return {
      email: res.email,
      companyName: res.company_name,
      invitedByName: res.invited_by_name,
      hasAccount: res.has_account,
    }
  },

  acceptInvitation: (input: AcceptInvitationInput) =>
    api.post<MessageResponse>(
      '/auth/invitations/accept',
      { code: input.code, password: input.password, user_name: input.userName ?? '' },
      PUBLIC,
    ),
}
