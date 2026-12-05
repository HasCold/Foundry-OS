import { Building, MapPin, Network } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import type { Department, Organization, OrganizationLocation } from '@/features/setup/types'

interface PlacementLabelProps {
  department: Department | null
  organizations: Organization[]
  locations: Map<string, OrganizationLocation>
}

/** Organization / location / department of a member or invitation, as three compact lines. */
export function PlacementLabel({ department, organizations, locations }: PlacementLabelProps) {
  if (!department) return <Badge variant="muted">Not placed</Badge>
  const organization = organizations.find((o) => o.id === department.organizationId)
  const location = locations.get(department.locationId)
  return (
    <div className="space-y-0.5 text-xs">
      <p className="flex items-center gap-1.5 font-medium text-foreground">
        <Building className="h-3 w-3 text-muted-foreground" />
        {organization?.name ?? '…'}
      </p>
      <p className="flex items-center gap-1.5 text-muted-foreground">
        <MapPin className="h-3 w-3" />
        {location?.name ?? '…'}
      </p>
      <p className="flex items-center gap-1.5 text-muted-foreground">
        <Network className="h-3 w-3" />
        {department.name}
      </p>
    </div>
  )
}
