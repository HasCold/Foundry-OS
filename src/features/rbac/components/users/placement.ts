import type { Department } from '@/features/setup/types'

/** Where a member works. Only the department is saved; organization and location narrow the choice. */
export interface Placement {
  organizationId: string | null
  locationId: string | null
  departmentId: string | null
}

export const EMPTY_PLACEMENT: Placement = { organizationId: null, locationId: null, departmentId: null }

export function placementsOf(departments: Department[]): Placement[] {
  if (departments.length === 0) return [EMPTY_PLACEMENT]
  return departments.map((d) => ({ organizationId: d.organizationId, locationId: d.locationId, departmentId: d.id }))
}

/** The chosen departments, once each; null while any row is unfinished. */
export function departmentIdsOf(placements: Placement[]): string[] | null {
  if (placements.some((p) => !p.departmentId)) return null
  return [...new Set(placements.map((p) => p.departmentId as string))]
}
