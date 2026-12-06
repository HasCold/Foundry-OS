import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from '@/components/ui/toast-store'
import { SHOW_ERRORS_INLINE } from '@/lib/queryClient'
import { setupApi } from '../api/setupApi'
import type { BusinessDetails, DepartmentInput, LocationInput, OrganizationProfile } from '../types'

/**
 * Query keys for company setup, nested the way the data is: invalidating an
 * organization's key also refreshes its business details, locations and
 * departments.
 */
export const setupKeys = {
  all: ['setup'] as const,
  organizations: () => [...setupKeys.all, 'organizations'] as const,
  organization: (organizationId: string) => [...setupKeys.organizations(), organizationId] as const,
  businessDetails: (organizationId: string) => [...setupKeys.organization(organizationId), 'business-details'] as const,
  locations: (organizationId: string) => [...setupKeys.organization(organizationId), 'locations'] as const,
  departments: (organizationId: string, locationId: string) =>
    [...setupKeys.locations(organizationId), locationId, 'departments'] as const,
}

const saved = (title: string) => toast({ title, variant: 'success' })

// Every onSuccess returns its refetch, which keeps the mutation pending until
// the list shows the change (no double submits, no stale list behind a closed dialog).

// --- Organizations -------------------------------------------------------------

export function useOrganizations({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({ queryKey: setupKeys.organizations(), queryFn: setupApi.listOrganizations, enabled })
}

export function useCreateOrganization() {
  const qc = useQueryClient()
  return useMutation({
    ...SHOW_ERRORS_INLINE,
    mutationFn: (profile: OrganizationProfile) => setupApi.createOrganization(profile),
    onSuccess: () => {
      saved('Organization created')
      return qc.invalidateQueries({ queryKey: setupKeys.organizations(), exact: true })
    },
  })
}

export function useUpdateOrganization() {
  const qc = useQueryClient()
  return useMutation({
    ...SHOW_ERRORS_INLINE,
    mutationFn: ({ organizationId, profile }: { organizationId: string; profile: OrganizationProfile }) =>
      setupApi.updateOrganization(organizationId, profile),
    onSuccess: () => {
      saved('Organization updated')
      return qc.invalidateQueries({ queryKey: setupKeys.organizations(), exact: true })
    },
  })
}

// --- Business details ----------------------------------------------------------

export function useBusinessDetails(organizationId: string) {
  return useQuery({
    queryKey: setupKeys.businessDetails(organizationId),
    queryFn: () => setupApi.getBusinessDetails(organizationId),
  })
}

export function useUpdateBusinessDetails(organizationId: string) {
  const qc = useQueryClient()
  return useMutation({
    ...SHOW_ERRORS_INLINE,
    mutationFn: (details: BusinessDetails) => setupApi.updateBusinessDetails(organizationId, details),
    onSuccess: (details) => {
      qc.setQueryData(setupKeys.businessDetails(organizationId), details)
      saved('Business details updated')
    },
  })
}

// --- Locations -----------------------------------------------------------------

export function useLocations(organizationId: string | null) {
  return useQuery({
    queryKey: setupKeys.locations(organizationId ?? ''),
    queryFn: () => setupApi.listLocations(organizationId!),
    enabled: Boolean(organizationId),
  })
}

/**
 * Every location of every organization, by id: for screens that name the
 * place someone works (user administration). Shares the per-organization
 * location queries, so nothing is fetched twice.
 */
export function useLocationIndex() {
  const { data: organizations = [] } = useOrganizations()
  return useQueries({
    queries: organizations.map((o) => ({
      queryKey: setupKeys.locations(o.id),
      queryFn: () => setupApi.listLocations(o.id),
    })),
    combine: (results) => new Map(results.flatMap((r) => r.data ?? []).map((l) => [l.id, l])),
  })
}

export function useSaveLocation(organizationId: string) {
  const qc = useQueryClient()
  return useMutation({
    ...SHOW_ERRORS_INLINE,
    /** `locationId: null` adds a new location. */
    mutationFn: ({ locationId, input }: { locationId: string | null; input: LocationInput }) =>
      locationId ? setupApi.updateLocation(organizationId, locationId, input) : setupApi.createLocation(organizationId, input),
    onSuccess: (_loc, { locationId }) => {
      saved(locationId ? 'Location updated' : 'Location added')
      return qc.invalidateQueries({ queryKey: setupKeys.locations(organizationId), exact: true })
    },
  })
}

export function useSetPrimaryLocation(organizationId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (locationId: string) => setupApi.setPrimaryLocation(organizationId, locationId),
    onSuccess: () => {
      saved('Primary location changed')
      return qc.invalidateQueries({ queryKey: setupKeys.locations(organizationId), exact: true })
    },
  })
}

// --- Departments ---------------------------------------------------------------

export function useDepartments(organizationId: string | null, locationId: string | null) {
  return useQuery({
    queryKey: setupKeys.departments(organizationId ?? '', locationId ?? ''),
    queryFn: () => setupApi.listDepartments(organizationId!, locationId!),
    enabled: Boolean(organizationId && locationId),
  })
}

export function useSaveDepartment(organizationId: string, locationId: string) {
  const qc = useQueryClient()
  return useMutation({
    ...SHOW_ERRORS_INLINE,
    /** `departmentId: null` adds a new department. */
    mutationFn: ({ departmentId, input }: { departmentId: string | null; input: DepartmentInput }) =>
      departmentId
        ? setupApi.updateDepartment(organizationId, locationId, departmentId, input)
        : setupApi.createDepartment(organizationId, locationId, input),
    onSuccess: (_dept, { departmentId }) => {
      saved(departmentId ? 'Department updated' : 'Department added')
      return qc.invalidateQueries({ queryKey: setupKeys.departments(organizationId, locationId) })
    },
  })
}
