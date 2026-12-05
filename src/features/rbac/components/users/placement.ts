/** Where a member works. Only the department is saved; organization and location narrow the choice. */
export interface Placement {
  organizationId: string | null
  locationId: string | null
  departmentId: string | null
}

export const EMPTY_PLACEMENT: Placement = { organizationId: null, locationId: null, departmentId: null }
