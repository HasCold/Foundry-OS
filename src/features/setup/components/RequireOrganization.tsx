import { Outlet } from 'react-router-dom'
import { Building2, Loader2 } from 'lucide-react'
import { formErrorsOf } from '@/lib/api'
import { usePermissions } from '@/features/rbac/hooks/usePermissions'
import { useOrganizations } from '../hooks/useSetup'
import { OrganizationCard } from './OrganizationCard'

/**
 * Onboarding gate. A new company has no organization yet; until it has one,
 * every page is replaced by the form to create it. Creating it refreshes the
 * organizations query, and the gate opens on its own.
 *
 * Listing organizations needs company-profile read. A member without it can't
 * be told whether setup is done, and the gate isn't theirs to act on anyway,
 * so they go straight through.
 */
export function RequireOrganization() {
  const { can } = usePermissions()
  const canSeeOrganizations = can('setup.companyProfile', 'read')
  const organizations = useOrganizations({ enabled: canSeeOrganizations })

  if (!canSeeOrganizations) return <Outlet />

  if (organizations.isPending) {
    return (
      <div className="flex flex-1 items-center justify-center py-24">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    )
  }
  if (organizations.isError) {
    return <p className="p-6 text-sm text-destructive">{formErrorsOf(organizations.error).message}</p>
  }
  if (organizations.data.length > 0) return <Outlet />

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 py-6">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Building2 className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-xl font-semibold text-foreground">Set up your first organization</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            An organization is a business your company runs. Add its basic details to get started; you can add
            locations, departments and more organizations afterwards.
          </p>
        </div>
      </div>
      {can('setup.companyProfile', 'write') ? (
        <OrganizationCard organization={null} onCreated={() => {}} />
      ) : (
        <p className="rounded-md border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          Your company hasn&apos;t been set up yet. Ask its owner to create the first organization.
        </p>
      )}
    </div>
  )
}
