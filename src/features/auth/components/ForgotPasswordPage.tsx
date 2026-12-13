import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { formErrorsOf } from '@/lib/api'
import { useForgotPassword } from '../hooks/useAuth'
import { AuthLayout } from './AuthLayout'
import { AuthAlert, AuthField, AuthSubmit } from './AuthForm'

export function ForgotPasswordPage() {
  const navigate = useNavigate()
  const forgot = useForgotPassword()
  const [email, setEmail] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // The API answers the same whether or not the account exists, so the
    // next screen never reveals which emails are registered.
    forgot.mutate(email, { onSuccess: () => navigate(`/reset-password?email=${encodeURIComponent(email)}`) })
  }

  const { fields, message } = formErrorsOf(forgot.error)
  return (
    <AuthLayout title="Reset your password" description="Enter your account email and we'll send you a code to set a new password.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <AuthField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@company.com"
          error={fields.email}
          required
        />
        {message && <AuthAlert>{message}</AuthAlert>}
        <AuthSubmit pending={forgot.isPending}>Send code</AuthSubmit>
        <p className="text-center text-sm">
          <Link to="/login" className="text-muted-foreground hover:text-foreground">
            Back to sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}
