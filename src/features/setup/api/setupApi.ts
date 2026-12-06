import { api } from '@/lib/api'
import type { BusinessDetails, DepartmentInput, LocationInput, OrganizationProfile } from '../types'
import type { BusinessDetailsDTO, DepartmentProfileDTO, LocationProfileDTO, OrganizationProfileDTO } from './dto'
import {
  fromBusinessDetails,
  fromLocationInput,
  fromOrganizationProfile,
  toBusinessDetails,
  toDepartment,
  toLocation,
  toOrganization,
} from './mappers'

// Company setup. Access is enforced by the API (setup.companyProfile and
// setup.businessDetails permissions); a refusal comes back as a 403.

const org = (organizationId: string) => `/organizations/${encodeURIComponent(organizationId)}`
const loc = (organizationId: string, locationId: string) => `${org(organizationId)}/locations/${encodeURIComponent(locationId)}`

export const setupApi = {
  listOrganizations: async () =>
    (await api.get<{ organizations: OrganizationProfileDTO[] }>('/organizations')).organizations.map(toOrganization),

  createOrganization: async (profile: OrganizationProfile) =>
    toOrganization(await api.post<OrganizationProfileDTO>('/organizations', fromOrganizationProfile(profile))),

  updateOrganization: async (organizationId: string, profile: OrganizationProfile) =>
    toOrganization(await api.put<OrganizationProfileDTO>(org(organizationId), fromOrganizationProfile(profile))),

  getBusinessDetails: async (organizationId: string) =>
    toBusinessDetails(await api.get<BusinessDetailsDTO>(`${org(organizationId)}/business-details`)),

  updateBusinessDetails: async (organizationId: string, details: BusinessDetails) =>
    toBusinessDetails(await api.put<BusinessDetailsDTO>(`${org(organizationId)}/business-details`, fromBusinessDetails(details))),

  listLocations: async (organizationId: string) =>
    (await api.get<{ locations: LocationProfileDTO[] }>(`${org(organizationId)}/locations`)).locations.map(toLocation),

  createLocation: async (organizationId: string, input: LocationInput) =>
    toLocation(await api.post<LocationProfileDTO>(`${org(organizationId)}/locations`, fromLocationInput(input))),

  updateLocation: async (organizationId: string, locationId: string, input: LocationInput) =>
    toLocation(await api.put<LocationProfileDTO>(loc(organizationId, locationId), fromLocationInput(input))),

  setPrimaryLocation: async (organizationId: string, locationId: string) =>
    toLocation(await api.post<LocationProfileDTO>(`${loc(organizationId, locationId)}/primary`)),

  listDepartments: async (organizationId: string, locationId: string) =>
    (await api.get<{ departments: DepartmentProfileDTO[] }>(`${loc(organizationId, locationId)}/departments`)).departments.map(toDepartment),

  createDepartment: async (organizationId: string, locationId: string, input: DepartmentInput) =>
    toDepartment(await api.post<DepartmentProfileDTO>(`${loc(organizationId, locationId)}/departments`, input)),

  updateDepartment: async (organizationId: string, locationId: string, departmentId: string, input: DepartmentInput) =>
    toDepartment(
      await api.put<DepartmentProfileDTO>(`${loc(organizationId, locationId)}/departments/${encodeURIComponent(departmentId)}`, input),
    ),
}
