import { useState } from 'react'
import { MailPlus, RotateCw, XCircle } from 'lucide-react'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { DataTable, type DataTableColumn } from '@/components/ui/data-table'
import { formatDateTime } from '@/lib/utils'
import type { Organization, OrganizationLocation } from '@/features/setup/types'
import { useInvitations, useResendInvitation, useRevokeInvitation } from '../../hooks/useAccessControl'
import type { Invitation, Role } from '../../types'
import { PlacementLabel } from './PlacementLabel'

interface InvitationsCardProps {
  roles: Role[]
  organizations: Organization[]
  locations: Map<string, OrganizationLocation>
}

/** Invitations not yet accepted. An expired one stays here until it is resent or revoked. */
export function InvitationsCard({ roles, organizations, locations }: InvitationsCardProps) {
  const { data: invitations = [] } = useInvitations()
  const resend = useResendInvitation()
  const revoke = useRevokeInvitation()
  const [revoking, setRevoking] = useState<Invitation | null>(null)

  if (invitations.length === 0) return null

  const isExpired = (inv: Invitation) => Date.parse(inv.expiresAt) <= Date.now()
  const roleName = (id: string) => roles.find((r) => r.id === id)?.name ?? '…'

  const columns: DataTableColumn<Invitation>[] = [
    { id: 'email', header: 'Email', accessor: (i) => <span className="font-medium text-foreground">{i.email}</span>, sortValue: (i) => i.email },
    {
      id: 'placement',
      header: 'Will work in',
      accessor: (i) => <PlacementLabel departments={i.departments} organizations={organizations} locations={locations} />,
    },
    {
      id: 'roles',
      header: 'Roles',
      accessor: (i) =>
        i.roleIds.length === 0 ? (
          <span className="text-xs text-muted-foreground">None yet</span>
        ) : (
          <div className="flex flex-wrap gap-1">
            {i.roleIds.map((id) => (
              <Badge key={id} variant="outline">
                {roleName(id)}
              </Badge>
            ))}
          </div>
        ),
    },
    {
      id: 'expires',
      header: 'Link',
      accessor: (i) =>
        isExpired(i) ? (
          <Badge variant="muted">Expired</Badge>
        ) : (
          <span className="text-xs text-muted-foreground">Expires {formatDateTime(i.expiresAt)}</span>
        ),
      sortValue: (i) => i.expiresAt,
    },
    {
      id: 'actions',
      header: '',
      headerClassName: 'w-52',
      accessor: (i) => (
        <div className="flex justify-end gap-1">
          <Button size="sm" variant="ghost" disabled={resend.isPending} onClick={() => resend.mutate(i.id)}>
            <RotateCw />
            Resend
          </Button>
          <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => setRevoking(i)}>
            <XCircle />
            Revoke
          </Button>
        </div>
      ),
    },
  ]

  return (
    <Card>
      <CardHeader className="flex flex-row items-center gap-3 space-y-0">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <MailPlus className="h-5 w-5" />
        </div>
        <div>
          <CardTitle>Pending invitations</CardTitle>
          <CardDescription className="mt-1">People who haven&apos;t accepted yet. Resending emails a new link.</CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <DataTable columns={columns} data={invitations} rowKey={(i) => i.id} defaultSort={{ columnId: 'expires', direction: 'desc' }} />
      </CardContent>

      <ConfirmDialog
        open={!!revoking}
        title={`Revoke the invitation for ${revoking?.email}?`}
        description="The link in their email stops working. You can invite them again later."
        confirmLabel="Revoke invitation"
        isPending={revoke.isPending}
        onClose={() => setRevoking(null)}
        onConfirm={() => revoking && revoke.mutate(revoking.id, { onSuccess: () => setRevoking(null) })}
      />
    </Card>
  )
}
