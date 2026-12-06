import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { API_ERROR, formErrorsOf, hasErrorCode } from '@/lib/api'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useResendVerification, useSignUp } from '../hooks/useAuth'
import { INDUSTRY_TYPES, type IndustryType } from '../types'
import { AuthLayout } from './AuthLayout'
import { AuthAlert, AuthField, AuthSubmit } from './AuthForm'

export function SignUpPage() {
  const navigate = useNavigate()
  const signUp = useSignUp()
  const resend = useResendVerification()

  const [organizationName, setOrganizationName] = useState('')
  const [industry, setIndustry] = useState<IndustryType>(INDUSTRY_TYPES[0])
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const passwordsMatch = password === confirmPassword
  const showMismatch = !passwordsMatch && (submitted || confirmPassword.length >= password.length)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    if (!passwordsMatch) return
    signUp.mutate(
      { organizationName, industry, fullName, email, password },
      { onSuccess: (res) => navigate(`/verify?email=${encodeURIComponent(res.verification_sent_to)}`) },
    )
  }

  const { fields, message } = formErrorsOf(signUp.error)
  return (
    <AuthLayout title="Create your FoundryOS account" description="Set up your company. We'll email you a code to verify your address.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <AuthField
          label="Company name"
          name="organization_name"
          value={organizationName}
          onChange={(e) => setOrganizationName(e.target.value)}
          placeholder="Northbridge Fabrication"
          error={fields.organization_name}
          required
        />
        <div className="space-y-1.5">
          <Label className="text-slate-300">Industry</Label>
          <Select value={industry} onValueChange={(v) => setIndustry(v as IndustryType)}>
            <SelectTrigger className="border-slate-700 bg-slate-800 text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {INDUSTRY_TYPES.map((type) => (
                <SelectItem key={type} value={type}>
                  {type}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <AuthField
          label="Your full name"
          name="full_name"
          autoComplete="name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Muhammad Hasan Ali"
          error={fields.full_name}
          required
        />
        <AuthField
          label="Work email"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@company.com"
          error={fields.email}
          required
        />
        <AuthField
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="At least 8 characters, a letter and a number"
          error={fields.password}
          required
        />
        <AuthField
          label="Confirm password"
          name="confirm_password"
          type="password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Type the password again"
          error={showMismatch ? "passwords don't match" : undefined}
          required
        />

        {message && (
          <AuthAlert>
            {message}
            {hasErrorCode(signUp.error, API_ERROR.emailPendingVerification) && (
              <>
                {' '}
                <button
                  type="button"
                  disabled={resend.isPending}
                  onClick={() =>
                    resend.mutate(email, { onSettled: () => navigate(`/verify?email=${encodeURIComponent(email)}`) })
                  }
                  className="font-medium underline disabled:opacity-60"
                >
                  Verify it now
                </button>
              </>
            )}
            {hasErrorCode(signUp.error, API_ERROR.conflict) && (
              <>
                {' '}
                <Link to="/login" state={{ email }} className="font-medium underline">
                  Sign in
                </Link>
              </>
            )}
          </AuthAlert>
        )}

        <AuthSubmit pending={signUp.isPending}>Create account</AuthSubmit>

        <p className="text-center text-sm text-slate-400">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-blue-400 hover:text-blue-300">
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}
