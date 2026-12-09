import { useState } from 'react'
import { Eye, EyeOff, Loader2, Wand2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { formErrorsOf } from '@/lib/api'
import { cn } from '@/lib/utils'
import { useAddMember, useCreateInvitation } from '../../hooks/useAccessControl'
import type { Role } from '../../types'
import { AssignmentChecklist } from '../AssignmentChecklist'
import { departmentIdsOf, EMPTY_PLACEMENT, type Placement } from './placement'
import { PlacementList } from './PlacementList'

interface InviteDialogProps {
  open: boolean
  roles: Role[]
  onClose: () => void
}

type Mode = 'invite' | 'direct'

/**
 * Brings someone into the company, two ways: an emailed link they accept
 * themselves, or adding them at once with a password the super user sets.
 */
export function InviteDialog({ open, roles, onClose }: InviteDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-w-3xl">{open && <InviteForm roles={roles} onClose={onClose} />}</DialogContent>
    </Dialog>
  )
}

function InviteForm({ roles, onClose }: { roles: Role[]; onClose: () => void }) {
  const invite = useCreateInvitation()
  const add = useAddMember()
  const [mode, setMode] = useState<Mode>('invite')
  const [email, setEmail] = useState('')
  const [userName, setUserName] = useState('')
  const [password, setPassword] = useState('')
  const [placements, setPlacements] = useState<Placement[]>([EMPTY_PLACEMENT])
  const [roleIds, setRoleIds] = useState<string[]>([])
  const departmentIds = departmentIdsOf(placements)

  const isDirect = mode === 'direct'
  const pending = invite.isPending || add.isPending
  const canSubmit = Boolean(email.trim()) && departmentIds !== null && !pending

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!departmentIds) return
    if (isDirect) {
      add.mutate({ email: email.trim(), userName: userName.trim(), password, departmentIds, roleIds }, { onSuccess: onClose })
    } else {
      invite.mutate({ email: email.trim(), departmentIds, roleIds }, { onSuccess: onClose })
    }
  }

  const { fields, message } = formErrorsOf(isDirect ? add.error : invite.error)
  return (
    <form onSubmit={submit} className="space-y-4">
      <DialogHeader>
        <DialogTitle>{isDirect ? 'Add a user' : 'Invite a user'}</DialogTitle>
        <DialogDescription>
          {isDirect
            ? "They join right away, no email needed. They sign in with the email and password you set here."
            : "We'll email them a link to join. It works for 72 hours, and you can resend it from the pending list."}
        </DialogDescription>
      </DialogHeader>

      <ModeSwitch value={mode} onChange={setMode} disabled={pending} />

      <div className="space-y-1.5">
        <Label htmlFor="invite-email">Email</Label>
        <Input
          id="invite-email"
          type="email"
          autoFocus
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="name@company.com"
          aria-invalid={Boolean(fields.email)}
          required
        />
        {fields.email && <p className="text-xs text-destructive">{fields.email}</p>}
      </div>

      {isDirect && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="invite-user-name">User name</Label>
            <Input
              id="invite-user-name"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="Their name"
              aria-invalid={Boolean(fields.userName)}
            />
            {fields.userName && <p className="text-xs text-destructive">{fields.userName}</p>}
          </div>
          <PasswordField value={password} onChange={setPassword} error={fields.password} />
          <p className="text-xs text-muted-foreground sm:col-span-2">
            If this email already has a FoundryOS account, the user name and password are ignored: they keep their own user name and sign in with
            their own.
          </p>
        </div>
      )}

      <section className="space-y-2">
        <h3 className="text-sm font-medium text-foreground">Will work in</h3>
        <PlacementList value={placements} onChange={setPlacements} error={fields.departmentIds} />
      </section>

      <AssignmentChecklist
        label="Roles"
        hint="Optional. You can change them any time after they join."
        items={roles.map((r) => ({ id: r.id, name: r.name, description: r.description }))}
        selectedIds={roleIds}
        onChange={setRoleIds}
        emptyMessage="No roles yet. Create one under Roles, or add them now and assign roles later."
      />

      {message && <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{message}</p>}

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose} disabled={pending}>
          Cancel
        </Button>
        <Button type="submit" disabled={!canSubmit}>
          {pending && <Loader2 className="animate-spin" />}
          {isDirect ? 'Add user' : 'Send invitation'}
        </Button>
      </DialogFooter>
    </form>
  )
}

const MODES: { value: Mode; label: string }[] = [
  { value: 'invite', label: 'Send invite link' },
  { value: 'direct', label: 'Add directly' },
]

function ModeSwitch({ value, onChange, disabled }: { value: Mode; onChange: (mode: Mode) => void; disabled: boolean }) {
  return (
    <div role="radiogroup" aria-label="How to add them" className="inline-flex rounded-md border border-border p-0.5">
      {MODES.map((m) => (
        <button
          key={m.value}
          type="button"
          role="radio"
          aria-checked={value === m.value}
          disabled={disabled}
          onClick={() => onChange(m.value)}
          className={cn(
            'rounded px-3 py-1.5 text-sm font-medium transition-colors disabled:opacity-50',
            value === m.value ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {m.label}
        </button>
      ))}
    </div>
  )
}

function PasswordField({ value, onChange, error }: { value: string; onChange: (value: string) => void; error?: string }) {
  const [visible, setVisible] = useState(false)
  const generate = () => {
    onChange(generatePassword())
    setVisible(true)
  }

  return (
    <div className="space-y-1.5">
      <Label htmlFor="invite-password">Password</Label>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Input
            id="invite-password"
            type={visible ? 'text' : 'password'}
            autoComplete="new-password"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="At least 8 characters, a letter and a number"
            aria-invalid={Boolean(error)}
            className="pr-9"
          />
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? 'Hide password' : 'Show password'}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        <Button type="button" variant="outline" onClick={generate}>
          <Wand2 />
          Generate
        </Button>
      </div>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}

const LETTERS = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ'
const DIGITS = '23456789'

/** 14 random characters (no look-alikes such as l/1, O/0), always with a letter and a number. */
function generatePassword(): string {
  const all = LETTERS + DIGITS
  const pick = (chars: string) => chars[crypto.getRandomValues(new Uint32Array(1))[0] % chars.length]
  const chars = [pick(LETTERS), pick(DIGITS), ...Array.from({ length: 12 }, () => pick(all))]
  for (let i = chars.length - 1; i > 0; i--) {
    const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1)
    ;[chars[i], chars[j]] = [chars[j], chars[i]]
  }
  return chars.join('')
}
