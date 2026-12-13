import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from '@/components/ui/toast-store'
import { formErrorsOf } from '@/lib/api'
import { useChangePassword } from '../hooks/useAuth'
import { AuthLayout } from './AuthLayout'
import { AuthAlert, AuthField, AuthSubmit } from './AuthForm'
import { PROFILE_PATH } from './ProfilePage'

/** /change-password — the signed-in person sets a new password, opened from their profile. */
export function ChangePasswordPage() {
  const navigate = useNavigate()
  const change = useChangePassword()

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const mismatch = confirm !== newPassword && (submitted || confirm.length >= newPassword.length)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    if (confirm !== newPassword) return
    change.mutate(
      { currentPassword, newPassword },
      {
        onSuccess: () => {
          toast({ title: 'Password changed', variant: 'success' })
          navigate(PROFILE_PATH, { replace: true })
        },
      },
    )
  }

  const { fields, message } = formErrorsOf(change.error)
  return (
    <AuthLayout title="Change your password" description="You'll stay signed in here; other devices will be signed out.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <AuthField
          label="Current password"
          name="current_password"
          type="password"
          autoComplete="current-password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          error={fields.currentPassword}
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
        <AuthField
          label="Confirm new password"
          name="confirm_password"
          type="password"
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          error={mismatch ? 'Passwords do not match' : undefined}
          required
        />

        {message && <AuthAlert>{message}</AuthAlert>}

        <AuthSubmit pending={change.isPending}>Set new password</AuthSubmit>

        <div className="text-center text-sm">
          <Link to={PROFILE_PATH} className="text-muted-foreground hover:text-foreground">
            Back to my profile
          </Link>
        </div>
      </form>
    </AuthLayout>
  )
}
