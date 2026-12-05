import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useSaveMemberAccess } from '../../hooks/useAccessControl'
import type { Member, Role } from '../../types'
import { AssignmentChecklist } from '../AssignmentChecklist'
import { EMPTY_PLACEMENT, type Placement } from './placement'
import { PlacementPicker } from './PlacementPicker'

interface MemberAccessDialogProps {
  member: Member | null
  roles: Role[]
  onClose: () => void
}

/** Where a member works and which roles they hold. Placement is required for everyone but the super user. */
export function MemberAccessDialog({ member, roles, onClose }: MemberAccessDialogProps) {
  return (
    <Dialog open={member !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl">
        {member && <MemberAccessForm key={member.id} member={member} roles={roles} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  )
}

function MemberAccessForm({ member, roles, onClose }: { member: Member; roles: Role[]; onClose: () => void }) {
  const save = useSaveMemberAccess()
  const [placement, setPlacement] = useState<Placement>(
    member.department
      ? { organizationId: member.department.organizationId, locationId: member.department.locationId, departmentId: member.department.id }
      : EMPTY_PLACEMENT,
  )
  const [roleIds, setRoleIds] = useState(member.roleIds)

  const placementChanged = placement.departmentId !== (member.department?.id ?? null)
  const rolesChanged = roleIds.length !== member.roleIds.length || roleIds.some((id) => !member.roleIds.includes(id))
  const canSave = Boolean(placement.departmentId) && (placementChanged || rolesChanged)

  const submit = () =>
    save.mutate(
      {
        memberId: member.id,
        departmentId: placementChanged ? placement.departmentId : null,
        roleIds: rolesChanged ? roleIds : null,
      },
      { onSuccess: onClose },
    )

  return (
    <>
      <DialogHeader>
        <DialogTitle>Manage user — {member.user.fullName}</DialogTitle>
        <DialogDescription>{member.user.email}</DialogDescription>
      </DialogHeader>

      <section className="space-y-2">
        <h3 className="text-sm font-medium text-foreground">Works in</h3>
        <PlacementPicker value={placement} onChange={setPlacement} />
      </section>

      <AssignmentChecklist
        label="Roles"
        hint="The user can do everything their roles allow."
        items={roles.map((r) => ({ id: r.id, name: r.name, description: r.description }))}
        selectedIds={roleIds}
        onChange={setRoleIds}
        emptyMessage="No roles yet. Create one under Roles first."
      />

      <DialogFooter>
        <Button variant="outline" onClick={onClose} disabled={save.isPending}>
          Cancel
        </Button>
        <Button onClick={submit} disabled={!canSave || save.isPending}>
          {save.isPending && <Loader2 className="animate-spin" />}
          Save changes
        </Button>
      </DialogFooter>
    </>
  )
}
