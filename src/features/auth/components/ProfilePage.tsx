import { useState } from 'react'
import { Link } from 'react-router-dom'
import { KeyRound, Loader2 } from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { formErrorsOf } from '@/lib/api'
import { useSession, useUpdateProfile } from '../hooks/useAuth'
import { CHANGE_PASSWORD_PATH } from './RequireAuth'

export const PROFILE_PATH = '/profile'

/** /profile — open to everyone signed in, whatever their roles. */
export function ProfilePage() {
  const { user, company } = useSession()
  if (!user) return null

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader title="My profile" description="Your account is shared by every company you belong to." />

      <Card>
        <CardHeader>
          <CardTitle>Account</CardTitle>
          <CardDescription>Your user name shows in every company; changing it here changes it everywhere.</CardDescription>
        </CardHeader>
        <CardContent>
          <UserNameForm key={user.userName} current={user.userName} />
          <div className="mt-4 space-y-1.5">
            <Label htmlFor="profile-email">Email</Label>
            <Input id="profile-email" value={user.email} disabled />
            <p className="text-xs text-muted-foreground">You sign in with this email. It can't be changed.</p>
          </div>
        </CardContent>
      </Card>

      {company && (
        <Card>
          <CardHeader>
            <CardTitle>This company</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between gap-3 text-sm">
            <span className="font-medium">{company.name}</span>
            {company.isSuperUser ? <Badge>Super User</Badge> : <Badge variant="secondary">Member</Badge>}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Password</CardTitle>
          <CardDescription>Changing it signs you out on your other devices.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild variant="outline">
            <Link to={CHANGE_PASSWORD_PATH}>
              <KeyRound />
              Change password
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

function UserNameForm({ current }: { current: string }) {
  const update = useUpdateProfile()
  const [userName, setUserName] = useState(current)
  const unchanged = userName.trim() === current

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    update.mutate(userName.trim())
  }

  const { fields, message } = formErrorsOf(update.error)
  return (
    <form onSubmit={submit} className="space-y-1.5">
      <Label htmlFor="profile-user-name">User name</Label>
      <div className="flex gap-2">
        <Input
          id="profile-user-name"
          value={userName}
          onChange={(e) => setUserName(e.target.value)}
          aria-invalid={Boolean(fields.userName)}
          maxLength={150}
        />
        <Button type="submit" disabled={unchanged || !userName.trim() || update.isPending}>
          {update.isPending && <Loader2 className="animate-spin" />}
          Save
        </Button>
      </div>
      {(fields.userName || message) && <p className="text-xs text-destructive">{fields.userName ?? message}</p>}
    </form>
  )
}
