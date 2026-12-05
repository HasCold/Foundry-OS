import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Loader2 } from 'lucide-react'
import { formErrorsOf } from '@/lib/api'
import { authApi } from '../api/authApi'
import { useAcceptInvitation, useSession } from '../hooks/useAuth'
import type { InvitationPreview } from '../types'
import { AuthLayout } from './AuthLayout'
import { AuthAlert, AuthField, AuthSubmit } from './AuthForm'
import type { LoginNotice } from './LoginPage'

/**
 * /accept-invitation?code=… — the page the invitation email links to. It
 * looks the code up first, then asks a new person for a name and password,
 * or someone with an account for their current password.
 */
export function AcceptInvitationPage() {
  const [params] = useSearchParams()
  const code = params.get('code') ?? ''

  const lookup = useQuery({
    queryKey: ['auth', 'invitation', code],
    queryFn: () => authApi.lookupInvitation(code),
    enabled: code !== '',
    retry: false,
  })

  if (!code) return <InvalidLink message="This invitation link is incomplete. Open it again from the email." />
  if (lookup.isPending) {
    return (
      <AuthLayout title="Checking your invitation">
        <Loader2 className="mx-auto h-6 w-6 animate-spin text-slate-400" />
      </AuthLayout>
    )
  }
  if (lookup.isError) return <InvalidLink message={formErrorsOf(lookup.error).message ?? 'This invitation link is invalid.'} />
  return <AcceptForm code={code} invitation={lookup.data} />
}

function AcceptForm({ code, invitation }: { code: string; invitation: InvitationPreview }) {
  const navigate = useNavigate()
  const accept = useAcceptInvitation()
  const { user } = useSession()
  const [fullName, setFullName] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    accept.mutate(
      { code, password, fullName: invitation.hasAccount ? undefined : fullName },
      {
        onSuccess: (res) =>
          navigate('/login', { state: { notice: res.message, email: invitation.email } satisfies LoginNotice, replace: true }),
      },
    )
  }

  const { fields, message } = formErrorsOf(accept.error)
  return (
    <AuthLayout
      title={`Join ${invitation.companyName}`}
      description={`${invitation.invitedByName} invited ${invitation.email} to FoundryOS.`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {user && (
          <AuthAlert tone="info">
            You're signed in as {user.email}. Accepting signs you out so {invitation.email} can sign in.
          </AuthAlert>
        )}
        {invitation.hasAccount ? (
          <AuthAlert tone="info">You already have a FoundryOS account. Enter its password to accept.</AuthAlert>
        ) : (
          <AuthField
            label="Your full name"
            name="full_name"
            autoComplete="name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            error={fields.full_name}
            required
          />
        )}
        <AuthField
          label={invitation.hasAccount ? 'Password' : 'Choose a password'}
          name="password"
          type="password"
          autoComplete={invitation.hasAccount ? 'current-password' : 'new-password'}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={invitation.hasAccount ? '••••••••' : 'At least 8 characters, a letter and a number'}
          error={fields.password}
          required
        />
        {message && <AuthAlert>{message}</AuthAlert>}
        <AuthSubmit pending={accept.isPending}>Accept invitation</AuthSubmit>
      </form>
    </AuthLayout>
  )
}

function InvalidLink({ message }: { message: string }) {
  return (
    <AuthLayout title="Invitation unavailable">
      <div className="space-y-4">
        <AuthAlert>{message}</AuthAlert>
        <p className="text-center text-sm">
          <Link to="/login" className="font-medium text-blue-400 hover:text-blue-300">
            Go to sign in
          </Link>
        </p>
      </div>
    </AuthLayout>
  )
}
