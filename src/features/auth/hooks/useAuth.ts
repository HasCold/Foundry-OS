import { useMutation } from '@tanstack/react-query'
import { toast } from '@/components/ui/toast-store'
import { SHOW_ERRORS_INLINE } from '@/lib/queryClient'
import { authApi } from '../api/authApi'
import { signOut, startSession, loadProfile } from '../session'
import { useSessionStore } from '../store/sessionStore'
import type { AcceptInvitationInput, LoginInput, LoginResult, SignUpInput } from '../types'

/** The signed-in session (null when signed out) and its status. */
export function useSession() {
  const status = useSessionStore((s) => s.status)
  const session = useSessionStore((s) => s.session)
  const block = useSessionStore((s) => s.block)
  return { status, session, block, user: session?.user ?? null, company: session?.company ?? null }
}


export function useLogin() {
  return useMutation({
    ...SHOW_ERRORS_INLINE,
    mutationFn: async (input: LoginInput): Promise<LoginResult> => {
      const answer = await authApi.login(input)
      if (answer.kind === 'select-company') return answer
      await startSession(answer.session)
      return { kind: 'signed-in' }
    },
  })
}

export function useSelectCompany() {
  return useMutation({
    ...SHOW_ERRORS_INLINE,
    mutationFn: async ({ ticket, companyId }: { ticket: string; companyId: string }) => {
      await startSession(await authApi.selectCompany(ticket, companyId))
    },
  })
}

export function useSignUp() {
  return useMutation({ ...SHOW_ERRORS_INLINE, mutationFn: (input: SignUpInput) => authApi.signUp(input) })
}

export function useVerifyEmail() {
  return useMutation({ ...SHOW_ERRORS_INLINE, mutationFn: ({ email, code }: { email: string; code: string }) => authApi.verifyEmail(email, code) })
}

export function useResendVerification() {
  return useMutation({ ...SHOW_ERRORS_INLINE, mutationFn: (email: string) => authApi.resendVerification(email) })
}

export function useForgotPassword() {
  return useMutation({ ...SHOW_ERRORS_INLINE, mutationFn: (email: string) => authApi.forgotPassword(email) })
}

export function useResetPassword() {
  return useMutation({
    ...SHOW_ERRORS_INLINE,
    mutationFn: ({ email, code, newPassword }: { email: string; code: string; newPassword: string }) =>
      authApi.resetPassword(email, code, newPassword),
  })
}

export function useUpdateProfile() {
  return useMutation({
    ...SHOW_ERRORS_INLINE,
    mutationFn: async (userName: string) => {
      await authApi.updateProfile(userName)
      await loadProfile()
    },
    onSuccess: () => toast({ title: 'Profile saved', variant: 'success' }),
  })
}

export function useChangePassword() {
  return useMutation({
    ...SHOW_ERRORS_INLINE,
    mutationFn: ({ currentPassword, newPassword }: { currentPassword: string; newPassword: string }) =>
      authApi.changePassword(currentPassword, newPassword),
  })
}

/**
 * Accepting signs out whoever is signed in on this browser (the refresh
 * cookie is shared by every tab), so the invited person signs in next
 * instead of landing in someone else's session.
 */
export function useAcceptInvitation() {
  return useMutation({
    ...SHOW_ERRORS_INLINE,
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
