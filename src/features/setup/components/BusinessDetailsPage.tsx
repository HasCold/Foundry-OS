import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/shared/page-header'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useOrganizations } from '../hooks/useSetup'
import { BusinessDetailsCard } from './BusinessDetailsCard'
import { COMPANY_PROFILE_PATH } from './OrganizationOnboarding'

/**
 * Business Details: one tab per organization, because each business the
 * company runs is its own legal entity with its own registration, tax
 * numbers and contacts. A tab appears as soon as an organization is created
 * in Company Profile, and disappears when it's removed.
 */
export function BusinessDetailsPage() {
  const { data: organizations = [], isSuccess } = useOrganizations()
  const [selected, setSelected] = useState<string | undefined>(organizations[0]?.id)

  // Fall back to the first organization if the selected one was removed meanwhile.
  const activeTab = organizations.some((o) => o.id === selected) ? selected : organizations[0]?.id

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Business Details"
        description="Legal registration, tax numbers and contact details for each organization. Add organizations from Company Profile."
      />

      {isSuccess && organizations.length === 0 && (
        <p className="rounded-md border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          No organization yet. Business details are kept per organization —{' '}
          <Link to={COMPANY_PROFILE_PATH} className="font-medium text-primary hover:underline">
            create one in Company Profile
          </Link>{' '}
          first.
        </p>
      )}

      <Tabs value={activeTab} onValueChange={setSelected}>
        <TabsList className="h-auto flex-wrap justify-start">
          {organizations.map((o) => (
            <TabsTrigger key={o.id} value={o.id}>
              {o.name}
            </TabsTrigger>
          ))}
        </TabsList>

        {organizations.map((o) => (
          <TabsContent key={o.id} value={o.id}>
            <BusinessDetailsCard organization={o} />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}
