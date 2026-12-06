import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { formErrorsOf } from '@/lib/api'
import { useSaveRole } from '../../hooks/useAccessControl'
import type { Role, RoleInput } from '../../types'
import { PermissionMatrix } from '../PermissionMatrix'

interface RoleDialogProps {
  /** `null` while closed; `'new'` to create; a role to edit it. */
  role: Role | 'new' | null
  onClose: () => void
}

export function RoleDialog({ role, onClose }: RoleDialogProps) {
  return (
    <Dialog open={role !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl">
        {role && <RoleForm key={role === 'new' ? 'new' : role.id} role={role} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  )
}

function RoleForm({ role, onClose }: { role: Role | 'new'; onClose: () => void }) {
  const save = useSaveRole()
  const existing = role === 'new' ? null : role
  const [form, setForm] = useState<RoleInput>({
    name: existing?.name ?? '',
    description: existing?.description ?? '',
    permissions: existing?.permissions ?? [],
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    save.mutate({ roleId: existing?.id ?? null, input: form }, { onSuccess: onClose })
  }

  const { fields, message } = formErrorsOf(save.error)
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <DialogHeader>
        <DialogTitle>{existing ? `Edit role — ${existing.name}` : 'New role'}</DialogTitle>
        <DialogDescription>Pick exactly what this role can do. Each action stands on its own: Write or Delete doesn&apos;t include Read, so tick Read too if the role should open the screen.</DialogDescription>
      </DialogHeader>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="role-name">Role name</Label>
          <Input id="role-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Finance User" />
          {fields.name && <p className="text-xs text-destructive">{fields.name}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="role-description">Description</Label>
          <Input
            id="role-description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Reads finance"
          />
          {fields.description && <p className="text-xs text-destructive">{fields.description}</p>}
        </div>
      </div>

      <PermissionMatrix value={form.permissions} onChange={(permissions) => setForm({ ...form, permissions })} />

      {message && <p className="text-sm text-destructive">{message}</p>}

      <DialogFooter className="items-center sm:justify-between">
        <p className="text-xs text-muted-foreground">{form.permissions.length} permission(s) selected</p>
        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={onClose} disabled={save.isPending}>
            Cancel
          </Button>
          <Button type="submit" disabled={save.isPending || !form.name.trim()}>
            {save.isPending && <Loader2 className="animate-spin" />}
            {existing ? 'Save changes' : 'Create role'}
          </Button>
        </div>
      </DialogFooter>
    </form>
  )
}
