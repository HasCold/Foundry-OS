import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { formErrorsOf } from '@/lib/api'
import { useForgotPassword, useResetPassword } from '../hooks/useAuth'
import { AuthLayout } from './AuthLayout'
import { AuthAlert, AuthField, AuthSubmit, CHECK_SPAM_HINT } from './AuthForm'
import type { LoginNotice } from './LoginPage'

/** /reset-password?email=… — the code from the email plus a new password. */
export function ResetPasswordPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()

  const [email, setEmail] = useState(params.get('email') ?? '')
  const [code, setCode] = useState('')
  const [newPassword, setNewPassword] = useState('')

  const reset = useResetPassword()
  const resend = useForgotPassword()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    reset.mutate(
      { email, code, newPassword },
      {
        onSuccess: (res) =>
          navigate('/login', { state: { notice: res.message, email } satisfies LoginNotice, replace: true }),
      },
    )
  }

  const { fields, message } = formErrorsOf(reset.error)
  return (
    <AuthLayout title="Choose a new password" description="If an account exists for that email, we've sent it a 6-digit code.">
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
          label="Code"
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
        <AuthField
          label="New password"
          name="new_password"
          type="password"
          autoComplete="new-password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="At least 8 characters, a letter and a number"
          error={fields.newPassword}
          required
        />

        {message && <AuthAlert>{message}</AuthAlert>}
        {resend.isSuccess && !resend.isPending && <AuthAlert tone="success">If an account exists for that email, we've sent a new code.</AuthAlert>}

        <AuthSubmit pending={reset.isPending}>Set new password</AuthSubmit>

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
