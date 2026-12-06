import { useState } from 'react'
import { Loader2, Pencil, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { formErrorsOf } from '@/lib/api'
import { Can } from '@/features/rbac/components/Can'
import { useDepartments, useSaveDepartment } from '../hooks/useSetup'
import type { Department, DepartmentInput, OrganizationLocation } from '../types'

const EMPTY: DepartmentInput = { name: '', description: '' }

interface DepartmentsDialogProps {
  location: OrganizationLocation | null
  onClose: () => void
}

/**
 * The departments of one location, where members are placed. Departments are
 * added and renamed here; they can't be deleted, since members belong to them.
 */
export function DepartmentsDialog({ location, onClose }: DepartmentsDialogProps) {
  return (
    <Dialog open={location !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg">
        {location && <DepartmentsBody key={location.id} location={location} />}
      </DialogContent>
    </Dialog>
  )
}

function DepartmentsBody({ location }: { location: OrganizationLocation }) {
  const departments = useDepartments(location.organizationId, location.id)
  const save = useSaveDepartment(location.organizationId, location.id)

  // null: not editing; 'new': adding; otherwise the department being renamed.
  const [editing, setEditing] = useState<Department | 'new' | null>(null)
  const [draft, setDraft] = useState<DepartmentInput>(EMPTY)

  const startEditing = (target: Department | 'new') => {
    save.reset()
    setEditing(target)
    setDraft(target === 'new' ? EMPTY : { name: target.name, description: target.description })
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editing) return
    save.mutate(
      { departmentId: editing === 'new' ? null : editing.id, input: { name: draft.name.trim(), description: draft.description.trim() } },
      { onSuccess: () => setEditing(null) },
    )
  }

  const { fields, message } = formErrorsOf(save.error)
  return (
    <>
      <DialogHeader>
        <DialogTitle>Departments · {location.name}</DialogTitle>
        <DialogDescription>Members of this location are placed in one of these departments.</DialogDescription>
      </DialogHeader>

      {departments.isPending ? (
        <Loader2 className="mx-auto my-6 h-5 w-5 animate-spin text-muted-foreground" />
      ) : departments.isError ? (
        <p className="text-sm text-destructive">{formErrorsOf(departments.error).message}</p>
      ) : departments.data.length === 0 && editing === null ? (
        <p className="rounded-md border border-dashed border-border p-5 text-center text-sm text-muted-foreground">
          No departments yet.
        </p>
      ) : (
        <ul className="divide-y divide-border rounded-md border border-border">
          {departments.data.map((d) => (
            <li key={d.id} className="flex items-center justify-between gap-3 px-3 py-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground">{d.name}</p>
                {d.description && <p className="truncate text-xs text-muted-foreground">{d.description}</p>}
              </div>
              <Can resource="setup.companyProfile" action="write">
                <Button size="icon" variant="ghost" className="h-7 w-7" aria-label={`Rename ${d.name}`} onClick={() => startEditing(d)}>
                  <Pencil />
                </Button>
              </Can>
            </li>
          ))}
        </ul>
      )}

      {editing !== null ? (
        <form onSubmit={submit} className="space-y-3 rounded-md border border-border bg-muted/20 p-3">
          <div className="space-y-1.5">
            <Label htmlFor="department-name">{editing === 'new' ? 'New department' : 'Name'}</Label>
            <Input
              id="department-name"
              autoFocus
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              placeholder="Production"
              aria-invalid={Boolean(fields.name)}
            />
            {fields.name && <p className="text-xs text-destructive">{fields.name}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="department-description">Description</Label>
            <Input
              id="department-description"
              value={draft.description}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              placeholder="Optional"
            />
          </div>
          {message && <p className="text-sm text-destructive">{message}</p>}
          <div className="flex justify-end gap-2">
            <Button type="button" size="sm" variant="ghost" onClick={() => setEditing(null)} disabled={save.isPending}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={!draft.name.trim() || save.isPending}>
              {save.isPending && <Loader2 className="animate-spin" />}
              {editing === 'new' ? 'Add department' : 'Save'}
            </Button>
          </div>
        </form>
      ) : (
        <DialogFooter>
          <Can resource="setup.companyProfile" action="write">
            <Button size="sm" variant="outline" onClick={() => startEditing('new')}>
              <Plus />
              Add department
            </Button>
          </Can>
        </DialogFooter>
      )}
    </>
  )
}
