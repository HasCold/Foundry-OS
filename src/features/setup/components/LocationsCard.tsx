import { useState } from 'react'
import { Loader2, MapPin, Network, Pencil, Phone, Plus, Star } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Can } from '@/features/rbac/components/Can'
import type { OrganizationLocation } from '../types'
import { formErrorsOf } from '@/lib/api'
import { useLocations, useSaveLocation, useSetPrimaryLocation } from '../hooks/useSetup'
import { DepartmentsDialog } from './DepartmentsDialog'
import { LocationDialog } from './LocationDialog'

/**
 * One organization's sites (plants, warehouses, offices) and, per site, its
 * departments. Locations can't be deleted: members are placed at them.
 */
export function LocationsCard({ organizationId }: { organizationId: string }) {
  const query = useLocations(organizationId)
  const saveLocation = useSaveLocation(organizationId)
  const setPrimary = useSetPrimaryLocation(organizationId)
  const locations = query.data ?? []
  const [editing, setEditing] = useState<OrganizationLocation | 'new' | null>(null)
  const [viewingDepartments, setViewingDepartments] = useState<OrganizationLocation | null>(null)

  // Primary first, then alphabetical — the order people scan for.
  const sorted = [...locations].sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary) || a.name.localeCompare(b.name))

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <MapPin className="h-5 w-5" />
          </div>
          <div>
            <CardTitle>Locations</CardTitle>
            <CardDescription className="mt-1">Plants, warehouses and offices this organization operates from.</CardDescription>
          </div>
        </div>
        <Can resource="setup.companyProfile" action="write">
          <Button size="sm" variant="outline" onClick={() => setEditing('new')}>
            <Plus />
            Add location
          </Button>
        </Can>
      </CardHeader>

      <CardContent>
        {query.isPending ? (
          <Loader2 className="mx-auto my-6 h-5 w-5 animate-spin text-muted-foreground" />
        ) : query.isError ? (
          <p className="text-sm text-destructive">{formErrorsOf(query.error).message}</p>
        ) : sorted.length === 0 ? (
          <p className="rounded-md border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
            No locations yet. Add the first one — it becomes the primary location.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {sorted.map((location) => (
              <div key={location.id} className="flex flex-col gap-3 rounded-lg border border-border bg-muted/20 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">{location.name}</p>
                    <div className="mt-1 flex flex-wrap gap-1">
                      <Badge variant="secondary">{location.type}</Badge>
                      {location.isPrimary && (
                        <Badge variant="success">
                          <Star className="h-3 w-3" />
                          Primary
                        </Badge>
                      )}
                    </div>
                  </div>
                  <Can resource="setup.companyProfile" action="write">
                    <Button size="icon" variant="ghost" className="h-7 w-7 shrink-0" aria-label={`Edit ${location.name}`} onClick={() => setEditing(location)}>
                      <Pencil />
                    </Button>
                  </Can>
                </div>

                <div className="space-y-1 text-sm text-muted-foreground">
                  <p className="flex gap-2">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>
                      {[location.addressLine, location.city, location.stateProvince, location.postalCode, location.country].filter(Boolean).join(', ')}
                    </span>
                  </p>
                  {location.contactNumber && (
                    <p className="flex items-center gap-2">
                      <Phone className="h-3.5 w-3.5 shrink-0" />
                      {location.contactNumber}
                    </p>
                  )}
                </div>

                <div className="mt-auto flex items-center justify-between gap-2">
                  <Button size="xs" variant="ghost" className="px-0 text-primary hover:bg-transparent hover:underline" onClick={() => setViewingDepartments(location)}>
                    <Network className="h-3.5 w-3.5" />
                    Departments
                  </Button>
                  {!location.isPrimary && (
                    <Can resource="setup.companyProfile" action="write">
                      <Button
                        size="xs"
                        variant="ghost"
                        className="px-0 text-muted-foreground hover:bg-transparent hover:text-foreground hover:underline"
                        disabled={setPrimary.isPending}
                        onClick={() => setPrimary.mutate(location.id)}
                      >
                        Make primary
                      </Button>
                    </Can>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>

      <LocationDialog
        location={editing}
        isSaving={saveLocation.isPending}
        error={saveLocation.error}
        onClose={() => {
          saveLocation.reset()
          setEditing(null)
        }}
        onSave={(input) =>
          saveLocation.mutate(
            { locationId: editing === 'new' || !editing ? null : editing.id, input },
            { onSuccess: () => setEditing(null) },
          )
        }
      />

      <DepartmentsDialog location={viewingDepartments} onClose={() => setViewingDepartments(null)} />
    </Card>
  )
}
