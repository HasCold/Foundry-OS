import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { formErrorsOf } from '@/lib/api'
import { useResendVerification, useVerifyEmail } from '../hooks/useAuth'
import { AuthLayout } from './AuthLayout'
import { AuthAlert, AuthField, AuthSubmit, CHECK_SPAM_HINT } from './AuthForm'
import type { LoginNotice } from './LoginPage'

/** /verify?email=… — the email comes in the URL so a page reload keeps it. */
export function VerifyEmailPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()

  const [email, setEmail] = useState(params.get('email') ?? '')
  const [code, setCode] = useState('')

  const verify = useVerifyEmail()
  const resend = useResendVerification()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    verify.mutate(
      { email, code },
      {
        onSuccess: (next) => {
          if (next === 'await-approval') {
            navigate('/account-status', { state: { block: 'pending-approval' }, replace: true })
          } else {
            navigate('/login', { state: { notice: 'Email verified. Sign in to continue.', email } satisfies LoginNotice, replace: true })
          }
        },
      },
    )
  }

  const { fields, message } = formErrorsOf(verify.error)
  const resendError = formErrorsOf(resend.error).message
  return (
    <AuthLayout title="Verify your email" description="Enter the 6-digit code we sent to your email address.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <AuthField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={fields.email}
          required
        />
        <AuthField
          label="Verification code"
          name="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
          placeholder="123456"
          className="tracking-[0.4em]"
          error={fields.code}
          hint={CHECK_SPAM_HINT}
          required
        />

        {message && <AuthAlert>{message}</AuthAlert>}
        {resend.isSuccess && !resend.isPending && <AuthAlert tone="success">{resend.data.message}</AuthAlert>}
        {resendError && <AuthAlert>{resendError}</AuthAlert>}

        <AuthSubmit pending={verify.isPending}>Verify email</AuthSubmit>

        <div className="flex items-center justify-between text-sm">
          <button
            type="button"
            disabled={!email || resend.isPending}
            onClick={() => resend.mutate(email)}
            className="font-medium text-brand hover:underline disabled:opacity-50"
          >
            Send a new code
          </button>
          <Link to="/login" className="text-muted-foreground hover:text-foreground">
            Back to sign in
          </Link>
        </div>
      </form>
    </AuthLayout>
  )
}
