import { Building, MapPin, Network } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import type { Department, Organization, OrganizationLocation } from '@/features/setup/types'

interface PlacementLabelProps {
  departments: Department[]
  organizations: Organization[]
  locations: Map<string, OrganizationLocation>
}

/** Organization / location / department of each place a member or invitee works, as three compact lines each. */
export function PlacementLabel({ departments, organizations, locations }: PlacementLabelProps) {
  if (departments.length === 0) return <Badge variant="muted">Not placed</Badge>
  return (
    <div className="space-y-2">
      {departments.map((department) => (
        <div key={department.id} className="space-y-0.5 text-xs">
          <p className="flex items-center gap-1.5 font-medium text-foreground">
            <Building className="h-3 w-3 text-muted-foreground" />
            {organizations.find((o) => o.id === department.organizationId)?.name ?? '…'}
          </p>
          <p className="flex items-center gap-1.5 text-muted-foreground">
            <MapPin className="h-3 w-3" />
            {locations.get(department.locationId)?.name ?? '…'}
          </p>
          <p className="flex items-center gap-1.5 text-muted-foreground">
            <Network className="h-3 w-3" />
            {department.name}
          </p>
        </div>
      ))}
    </div>
  )
}
