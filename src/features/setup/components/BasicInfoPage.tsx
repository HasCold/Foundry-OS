import { useState } from 'react'
import { Plus } from 'lucide-react'
import { usePermissions } from '@/features/rbac/hooks/usePermissions'
import { PageHeader } from '@/components/shared/page-header'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Can } from '@/features/rbac/components/Can'
import { useOrganizations } from '../hooks/useSetup'
import { OrganizationCard } from './OrganizationCard'
import { LocationsCard } from './LocationsCard'

/** Tab value for the not-yet-saved organization being created. */
const NEW_TAB = 'new'

/**
 * Company Profile: one tab per organization (business) the company runs,
 * each with its own profile and locations, plus "Add organization" to set
 * up another one under the same account.
 */
export function BasicInfoPage() {
  const { data: organizations = [], isSuccess } = useOrganizations()
  const { can } = usePermissions()
  const [selected, setSelected] = useState<string>(organizations[0]?.id ?? NEW_TAB)
  const [isCreating, setIsCreating] = useState(false)

  // Before the list loads, or for an id no longer listed, show the first organization.
  const isSelectionValid = (selected === NEW_TAB && isCreating) || organizations.some((o) => o.id === selected)
  const activeTab = isSelectionValid ? selected : organizations[0]?.id

  const startCreating = () => {
    setIsCreating(true)
    setSelected(NEW_TAB)
  }
  const stopCreating = (nextTab: string | undefined) => {
    setIsCreating(false)
    setSelected(nextTab ?? organizations[0]?.id ?? NEW_TAB)
  }

  if (isSuccess && organizations.length === 0) {
    return (
      <div className="flex flex-col gap-5">
        <PageHeader
          title="Set up your first organization"
          description="An organization is a business your company runs. Add its basic details to get started; you can add locations, departments and more organizations afterwards."
        />
        {can('setup.companyProfile', 'write') ? (
          <OrganizationCard organization={null} onCreated={setSelected} />
        ) : (
          <p className="rounded-md border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
            Your company hasn&apos;t been set up yet. Ask its owner to create the first organization.
          </p>
        )}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Company Profile"
        description="Every business your company runs from this account, each with its own settings and locations."
        actions={
          <Can resource="setup.companyProfile" action="write">
            <Button size="sm" onClick={startCreating} disabled={isCreating}>
              <Plus />
              Add organization
            </Button>
          </Can>
        }
      />

      <Tabs value={activeTab} onValueChange={setSelected}>
        <TabsList className="h-auto flex-wrap justify-start">
          {organizations.map((o) => (
            <TabsTrigger key={o.id} value={o.id}>
              {o.name}
            </TabsTrigger>
          ))}
          {isCreating && <TabsTrigger value={NEW_TAB}>New organization</TabsTrigger>}
        </TabsList>

        {organizations.map((o) => (
          <TabsContent key={o.id} value={o.id} className="flex flex-col gap-5">
            <OrganizationCard organization={o} />
            <LocationsCard organizationId={o.id} />
          </TabsContent>
        ))}

        {isCreating && (
          <TabsContent value={NEW_TAB}>
            <OrganizationCard
              organization={null}
              onCreated={(organizationId) => stopCreating(organizationId)}
              onCancelCreate={() => stopCreating(undefined)}
            />
          </TabsContent>
        )}
      </Tabs>
    </div>
  )
}
