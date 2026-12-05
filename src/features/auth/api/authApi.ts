import { api, type MessageResponse } from '@/lib/api'
import type { AcceptInvitationInput, InvitationPreview, LoginInput, SignUpInput, VerifyEmailNext } from '../types'
import type {
  LoginResponseDTO,
  LookupInvitationResponseDTO,
  MeResponseDTO,
  SessionDTO,
  SignUpResponseDTO,
  VerifyEmailResponseDTO,
} from './dto'

/** The public endpoints don't carry a session: `auth: false`. */
const PUBLIC = { auth: false } as const

export const authApi = {
  signUp: (input: SignUpInput) =>
    api.post<SignUpResponseDTO>(
      '/auth/signup',
      {
        organization_name: input.organizationName,
        industry: input.industry,
        full_name: input.fullName,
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

  login: (input: LoginInput) => api.post<LoginResponseDTO>('/auth/login', input, PUBLIC),

  selectCompany: (ticket: string, companyId: string) =>
    api.post<SessionDTO>('/auth/login/select-company', { selection_ticket: ticket, company_id: companyId }, PUBLIC),

  /** Ends the session server-side (the refresh cookie travels with it). */
  logout: () => api.post<MessageResponse>('/auth/logout', undefined, PUBLIC),

  me: () => api.get<MeResponseDTO>('/auth/me'),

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
      { code: input.code, password: input.password, full_name: input.fullName ?? '' },
      PUBLIC,
    ),
}
