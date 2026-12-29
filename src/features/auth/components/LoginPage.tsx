import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Building2, ChevronRight } from 'lucide-react'
import { API_ERROR, formErrorsOf, hasErrorCode } from '@/lib/api'
import { blockOf } from '../session'
import { useLogin, useSelectCompany } from '../hooks/useAuth'
import type { CompanyProfile } from '../types'
import { AuthLayout } from './AuthLayout'
import { AuthAlert, AuthField, AuthSubmit } from './AuthForm'

/** What another screen can pass to the login page (verified email, reset password, …). */
export interface LoginNotice {
  notice?: string
  email?: string
  /** The page that sent a signed-out visitor here; reopened after signing in. */
  from?: string
}

interface Selection {
  ticket: string
  companies: CompanyProfile[]
}

export function LoginPage() {
  const navigate = useNavigate()
  const { state } = useLocation() as { state: LoginNotice | null }

  const [email, setEmail] = useState(state?.email ?? '')
  const [password, setPassword] = useState('')
  const [selection, setSelection] = useState<Selection | null>(null)

  const login = useLogin()
  const selectCompany = useSelectCompany()

  // A company that can't be entered gets its own screen, not an error line.
  const onFailure = (err: unknown) => {
    const block = blockOf(err)
    if (block) navigate('/account-status', { state: { block }, replace: true })
  }

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    login.mutate(
      { email, password },
      {
        onSuccess: (result) => {
          if (result.kind === 'signed-in') navigate('/', { replace: true })
          else setSelection({ ticket: result.ticket, companies: result.companies })
        },
        onError: onFailure,
      },
    )
  }

  const pick = (company: CompanyProfile) => {
    if (!selection) return
    selectCompany.mutate(
      { ticket: selection.ticket, companyId: company.id },
      { onSuccess: () => navigate('/', { replace: true }), onError: onFailure },
    )
  }

  if (selection) {
    const { message } = formErrorsOf(selectCompany.error)
    return (
      <AuthLayout title="Choose a company" description="Your account belongs to several companies. Pick the one to work in.">
        <div className="space-y-2">
          {selection.companies.map((company) => (
            <button
              key={company.id}
              type="button"
              disabled={selectCompany.isPending}
              onClick={() => pick(company)}
              className="flex w-full items-center gap-3 rounded-lg border border-border bg-muted/40 px-3 py-3 text-left transition hover:border-primary hover:bg-muted disabled:opacity-60"
            >
              <Building2 className="h-5 w-5 shrink-0 text-brand" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-foreground">{company.name}</span>
                <span className="block truncate text-xs text-muted-foreground">
                  {company.industry}
                  {company.isSuperUser && ' · Super user'}
                </span>
              </span>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </button>
          ))}
          {message && <AuthAlert>{message}</AuthAlert>}
          <button
            type="button"
            onClick={() => {
              setSelection(null)
              setPassword('')
            }}
            className="w-full pt-2 text-center text-sm text-muted-foreground hover:text-foreground"
          >
            Use a different account
          </button>
        </div>
      </AuthLayout>
    )
  }

  const { fields, message } = formErrorsOf(login.error)
  return (
    <AuthLayout title="Sign in to FoundryOS" description="Enter your email and password to access the shop floor.">
      <form onSubmit={handleLogin} className="space-y-4">
        {state?.notice && !login.error && <AuthAlert tone="success">{state.notice}</AuthAlert>}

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
        <AuthField
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          error={fields.password}
          required
          aside={
            <Link to="/forgot-password" className="text-xs font-medium text-brand hover:underline">
              Forgot password?
            </Link>
          }
        />

        {message && (
          <AuthAlert>
            {message}
            {hasErrorCode(login.error, API_ERROR.emailNotVerified) && (
              <>
                {' '}
                <Link to={`/verify?email=${encodeURIComponent(email)}`} className="font-medium underline">
                  Verify it now
                </Link>
              </>
            )}
          </AuthAlert>
        )}

        <AuthSubmit pending={login.isPending}>Sign in</AuthSubmit>

        <p className="text-center text-sm text-muted-foreground">
          New to FoundryOS?{' '}
          <Link to="/signup" className="font-medium text-brand hover:underline">
            Create an account
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}
