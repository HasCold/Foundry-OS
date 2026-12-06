import { useState } from 'react'
import { Crown, MailPlus, ShieldCheck, UserCheck, UserX } from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { DataTable, type DataTableColumn } from '@/components/ui/data-table'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useLocationIndex, useOrganizations } from '@/features/setup/hooks/useSetup'
import { useMembers, useRoles, useSetMemberStatus } from '../../hooks/useAccessControl'
import type { Member } from '../../types'
import { InvitationsCard } from './InvitationsCard'
import { InviteDialog } from './InviteDialog'
import { MemberAccessDialog } from './MemberAccessDialog'
import { PlacementLabel } from './PlacementLabel'

/** Organization filter value meaning "don't filter". */
const ALL_ORGANIZATIONS = 'all'

export function UsersPage() {
  const members = useMembers()
  const { data: roles = [] } = useRoles()
  const { data: organizations = [] } = useOrganizations()
  const locations = useLocationIndex()
  const setStatus = useSetMemberStatus()

  const [managing, setManaging] = useState<Member | null>(null)
  const [inviting, setInviting] = useState(false)
  const [organizationFilter, setOrganizationFilter] = useState(ALL_ORGANIZATIONS)

  const all = members.data ?? []
  // The super user spans every organization, so they show under each filter.
  const visible =
    organizationFilter === ALL_ORGANIZATIONS
      ? all
      : all.filter((m) => m.isSuperUser || m.departments.some((d) => d.organizationId === organizationFilter))

  const roleName = (id: string) => roles.find((r) => r.id === id)?.name ?? '…'

  const columns: DataTableColumn<Member>[] = [
    {
      id: 'name',
      header: 'User',
      accessor: (m) => (
        <div>
          <p className="flex items-center gap-1.5 font-medium text-foreground">
            {m.user.fullName}
            {m.isSuperUser && (
              <Badge variant="warning">
                <Crown className="h-3 w-3" />
                Super User
              </Badge>
            )}
          </p>
          <p className="text-xs text-muted-foreground">{m.user.email}</p>
        </div>
      ),
      sortValue: (m) => m.user.fullName.toLowerCase(),
    },
    {
      id: 'placement',
      header: 'Works in',
      accessor: (m) =>
        m.isSuperUser && m.departments.length === 0 ? (
          <span className="text-xs text-muted-foreground">All organizations</span>
        ) : (
          <PlacementLabel departments={m.departments} organizations={organizations} locations={locations} />
        ),
      sortValue: (m) => m.departments[0]?.name ?? '',
    },
    {
      id: 'roles',
      header: 'Roles',
      accessor: (m) => {
        if (m.isSuperUser) return <span className="text-xs text-muted-foreground">Full access to everything</span>
        if (m.roleIds.length === 0) return <Badge variant="muted">No access assigned</Badge>
        return (
          <div className="flex flex-wrap gap-1">
            {m.roleIds.map((id) => (
              <Badge key={id} variant="outline">
                {roleName(id)}
              </Badge>
            ))}
          </div>
        )
      },
    },
    {
      id: 'status',
      header: 'Status',
      accessor: (m) => (
        <Badge variant={m.status === 'active' ? 'success' : 'muted'}>{m.status === 'active' ? 'Active' : 'Deactivated'}</Badge>
      ),
      sortValue: (m) => m.status,
    },
    {
      id: 'actions',
      header: '',
      headerClassName: 'w-56',
      accessor: (m) =>
        m.isSuperUser ? null : (
          <div className="flex justify-end gap-1">
            <Button size="sm" variant="ghost" onClick={() => setManaging(m)}>
              <ShieldCheck />
              Manage
            </Button>
            {m.status === 'active' ? (
              <Button
                size="sm"
                variant="ghost"
                className="text-destructive hover:text-destructive"
                disabled={setStatus.isPending}
                onClick={() => setStatus.mutate({ memberId: m.id, active: false })}
              >
                <UserX />
                Deactivate
              </Button>
            ) : (
              <Button size="sm" variant="ghost" disabled={setStatus.isPending} onClick={() => setStatus.mutate({ memberId: m.id, active: true })}>
                <UserCheck />
                Reactivate
              </Button>
            )}
          </div>
        ),
    },
  ]

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="User Administration"
        description="Invite people, place them in their departments, and decide what each of them can access."
        actions={
          <Button size="sm" onClick={() => setInviting(true)}>
            <MailPlus />
            Invite user
          </Button>
        }
      />

      <Card>
        <CardContent className="pt-6">
          <DataTable
            columns={columns}
            data={visible}
            rowKey={(m) => m.id}
            searchable
            searchPlaceholder="Search by name or email…"
            searchAccessor={(m) => `${m.user.fullName} ${m.user.email}`}
            defaultSort={{ columnId: 'name', direction: 'asc' }}
            emptyMessage={members.isPending ? 'Loading users…' : 'No users match.'}
            toolbar={
              <Select value={organizationFilter} onValueChange={setOrganizationFilter}>
                <SelectTrigger className="w-56" aria-label="Filter by organization">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL_ORGANIZATIONS}>All organizations</SelectItem>
                  {organizations.map((o) => (
                    <SelectItem key={o.id} value={o.id}>
                      {o.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            }
          />
        </CardContent>
      </Card>

      <InvitationsCard roles={roles} organizations={organizations} locations={locations} />

      <MemberAccessDialog member={managing} roles={roles} onClose={() => setManaging(null)} />
      <InviteDialog open={inviting} roles={roles} onClose={() => setInviting(false)} />
    </div>
  )
}
