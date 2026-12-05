import { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { DataTable, type DataTableColumn } from '@/components/ui/data-table'
import type { Role } from '../../types'
import { useDeleteRole, useMembers, useRoles, useSaveRole } from '../../hooks/useAccessControl'
import { RoleDialog } from './RoleDialog'

export function RolesPage() {
  const { data: roles = [], isPending } = useRoles()
  const { data: members = [] } = useMembers()
  const saveRole = useSaveRole()
  const deleteRole = useDeleteRole()
  const [editing, setEditing] = useState<Role | 'new' | null>(null)
  const [deleting, setDeleting] = useState<Role | null>(null)

  const holders = (roleId: string) => members.filter((m) => m.roleIds.includes(roleId)).length

  const columns: DataTableColumn<Role>[] = [
    {
      id: 'name',
      header: 'Role',
      accessor: (r) => (
        <div>
          <p className="font-medium text-foreground">{r.name}</p>
          <p className="text-xs text-muted-foreground">{r.description}</p>
        </div>
      ),
      sortValue: (r) => r.name.toLowerCase(),
    },
    { id: 'permissions', header: 'Permissions', accessor: (r) => r.permissions.length, sortValue: (r) => r.permissions.length },
    {
      id: 'usage',
      header: 'Assigned to',
      accessor: (r) => <span className="text-xs text-muted-foreground">{holders(r.id)} user(s)</span>,
      sortValue: (r) => holders(r.id),
    },
    {
      id: 'actions',
      header: '',
      headerClassName: 'w-24',
      accessor: (r) => (
        <div className="flex justify-end gap-1">
          <Button size="icon" variant="ghost" aria-label={`Edit ${r.name}`} onClick={() => setEditing(r)}>
            <Pencil />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            aria-label={`Delete ${r.name}`}
            onClick={() => setDeleting(r)}
            className="text-destructive hover:text-destructive"
          >
            <Trash2 />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Roles"
        description="A role is a named set of permissions. Give users one or more roles; their access is everything their roles allow."
        actions={
          <Button size="sm" onClick={() => setEditing('new')}>
            <Plus />
            New role
          </Button>
        }
      />

      <Card>
        <CardContent className="pt-6">
          <DataTable
            columns={columns}
            data={roles}
            rowKey={(r) => r.id}
            searchable
            searchPlaceholder="Search roles…"
            searchAccessor={(r) => `${r.name} ${r.description}`}
            defaultSort={{ columnId: 'name', direction: 'asc' }}
            emptyMessage={isPending ? 'Loading roles…' : 'No roles yet — create one to start granting access.'}
          />
        </CardContent>
      </Card>

      <RoleDialog
        role={editing}
        isSaving={saveRole.isPending}
        onClose={() => setEditing(null)}
        onSave={(input) =>
          saveRole.mutate(
            { roleId: editing === 'new' || !editing ? null : editing.id, input },
            { onSuccess: () => setEditing(null) },
          )
        }
      />

      <ConfirmDialog
        open={!!deleting}
        title={`Delete role "${deleting?.name}"?`}
        description="This can't be undone. A role that is still assigned to a user can't be deleted; remove it from them first."
        confirmLabel="Delete role"
        isPending={deleteRole.isPending}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && deleteRole.mutate(deleting.id, { onSuccess: () => setDeleting(null) })}
      />
    </div>
  )
}
