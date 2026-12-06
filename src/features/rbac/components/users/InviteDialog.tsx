import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { formErrorsOf } from '@/lib/api'
import { useCreateInvitation } from '../../hooks/useAccessControl'
import type { Role } from '../../types'
import { AssignmentChecklist } from '../AssignmentChecklist'
import { departmentIdsOf, EMPTY_PLACEMENT, type Placement } from './placement'
import { PlacementList } from './PlacementList'

interface InviteDialogProps {
  open: boolean
  roles: Role[]
  onClose: () => void
}

/**
 * Invites someone into the company. FoundryOS emails them a link; they choose
 * their own password (or confirm their existing account) when they accept,
 * and join in these departments (in one organization or several) with these roles.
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
  const [email, setEmail] = useState('')
  const [placements, setPlacements] = useState<Placement[]>([EMPTY_PLACEMENT])
  const [roleIds, setRoleIds] = useState<string[]>([])
  const departmentIds = departmentIdsOf(placements)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!departmentIds) return
    invite.mutate({ email: email.trim(), departmentIds, roleIds }, { onSuccess: onClose })
  }

  const { fields, message } = formErrorsOf(invite.error)
  return (
    <form onSubmit={submit} className="space-y-4">
      <DialogHeader>
        <DialogTitle>Invite a user</DialogTitle>
        <DialogDescription>
          We&apos;ll email them a link to join. It works for 72 hours, and you can resend it from the pending list.
        </DialogDescription>
      </DialogHeader>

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
        emptyMessage="No roles yet. Create one under Roles, or invite now and assign roles later."
      />

      {message && <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{message}</p>}

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose} disabled={invite.isPending}>
          Cancel
        </Button>
        <Button type="submit" disabled={!email.trim() || !departmentIds || invite.isPending}>
          {invite.isPending && <Loader2 className="animate-spin" />}
          Send invitation
        </Button>
      </DialogFooter>
    </form>
  )
}
