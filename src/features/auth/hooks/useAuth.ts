import { useMutation } from '@tanstack/react-query'
import { authApi } from '../api/authApi'
import { toCompanyProfile } from '../api/mappers'
import { signOut, startSession } from '../session'
import { useSessionStore } from '../store/sessionStore'
import type { AcceptInvitationInput, LoginInput, LoginResult, SignUpInput } from '../types'

/** The signed-in session (null when signed out) and its status. */
export function useSession() {
  const status = useSessionStore((s) => s.status)
  const session = useSessionStore((s) => s.session)
  const block = useSessionStore((s) => s.block)
  return { status, session, block, user: session?.user ?? null, company: session?.company ?? null }
}

// The auth flow's mutations. Each form shows its own errors inline (field
// details, wrong password, …), so they opt out of the global error toast.
const inline = { meta: { silent: true } } as const

export function useLogin() {
  return useMutation({
    ...inline,
    mutationFn: async (input: LoginInput): Promise<LoginResult> => {
      const res = await authApi.login(input)
      if (res.next === 'session' && res.session) {
        await startSession(res.session)
        return { kind: 'signed-in' }
      }
      const sel = res.company_selection!
      return { kind: 'select-company', ticket: sel.selection_ticket, companies: sel.companies.map(toCompanyProfile) }
    },
  })
}

export function useSelectCompany() {
  return useMutation({
    ...inline,
    mutationFn: async ({ ticket, companyId }: { ticket: string; companyId: string }) => {
      await startSession(await authApi.selectCompany(ticket, companyId))
    },
  })
}

export function useSignUp() {
  return useMutation({ ...inline, mutationFn: (input: SignUpInput) => authApi.signUp(input) })
}

export function useVerifyEmail() {
  return useMutation({ ...inline, mutationFn: ({ email, code }: { email: string; code: string }) => authApi.verifyEmail(email, code) })
}

export function useResendVerification() {
  return useMutation({ ...inline, mutationFn: (email: string) => authApi.resendVerification(email) })
}

export function useForgotPassword() {
  return useMutation({ ...inline, mutationFn: (email: string) => authApi.forgotPassword(email) })
}

export function useResetPassword() {
  return useMutation({
    ...inline,
    mutationFn: ({ email, code, newPassword }: { email: string; code: string; newPassword: string }) =>
      authApi.resetPassword(email, code, newPassword),
  })
}

/**
 * Accepting signs out whoever is signed in on this browser (the refresh
 * cookie is shared by every tab), so the invited person signs in next
 * instead of landing in someone else's session.
 */
export function useAcceptInvitation() {
  return useMutation({
    ...inline,
    mutationFn: async (input: AcceptInvitationInput) => {
      const res = await authApi.acceptInvitation(input)
      if (useSessionStore.getState().status === 'signed-in') await signOut()
      return res
    },
  })
}

export function useSignOut() {
  return useMutation({ mutationFn: signOut })
}
