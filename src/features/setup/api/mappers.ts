import type { IndustryType } from '@/features/auth/types'
import type {
  BaseCurrencyCode,
  BusinessDetails,
  Department,
  LocationInput,
  LocationType,
  Organization,
  OrganizationLocation,
  OrganizationProfile,
} from '../types'
import type { BusinessDetailsDTO, DepartmentProfileDTO, LocationProfileDTO, LocationTypeDTO, OrganizationProfileDTO } from './dto'

const LOCATION_TYPE_TO_DTO: Record<LocationType, LocationTypeDTO> = {
  'Head Office': 'LOCATION_TYPE_HEAD_OFFICE',
  'Manufacturing Plant': 'LOCATION_TYPE_MANUFACTURING_PLANT',
  Warehouse: 'LOCATION_TYPE_WAREHOUSE',
  'Branch Office': 'LOCATION_TYPE_BRANCH_OFFICE',
  'Sales Office': 'LOCATION_TYPE_SALES_OFFICE',
}

const LOCATION_TYPE_FROM_DTO = Object.fromEntries(
  Object.entries(LOCATION_TYPE_TO_DTO).map(([label, dto]) => [dto, label]),
) as Record<LocationTypeDTO, LocationType>

export function toOrganization(dto: OrganizationProfileDTO): Organization {
  return {
    id: dto.token,
    name: dto.name,
    code: dto.code,
    industry: dto.industry as IndustryType,
    fiscalYearStart: dto.fiscal_year_start,
    fiscalYearEnd: dto.fiscal_year_end,
    baseCurrency: dto.base_currency as BaseCurrencyCode,
    timeZone: dto.time_zone,
  }
}

export function fromOrganizationProfile(p: OrganizationProfile) {
  return {
    name: p.name,
    code: p.code,
    industry: p.industry,
    fiscal_year_start: p.fiscalYearStart,
    fiscal_year_end: p.fiscalYearEnd,
    base_currency: p.baseCurrency,
    time_zone: p.timeZone,
  }
}

export function toBusinessDetails(dto: BusinessDetailsDTO): BusinessDetails {
  return {
    legalBusinessName: dto.legal_business_name,
    businessType: dto.business_type,
    registrationNumber: dto.registration_number,
    taxIdentificationNumber: dto.tax_identification_number,
    salesTaxRegistrationNumber: dto.sales_tax_registration_number,
    businessEmail: dto.business_email,
    contactNumber: dto.contact_number,
    website: dto.website,
  }
}

export function fromBusinessDetails(d: BusinessDetails) {
  return {
    legal_business_name: d.legalBusinessName,
    business_type: d.businessType,
    registration_number: d.registrationNumber,
    tax_identification_number: d.taxIdentificationNumber,
    sales_tax_registration_number: d.salesTaxRegistrationNumber,
    business_email: d.businessEmail,
    contact_number: d.contactNumber,
    website: d.website,
  }
}

export function toLocation(dto: LocationProfileDTO): OrganizationLocation {
  return {
    id: dto.token,
    organizationId: dto.organization_id,
    name: dto.name,
    type: LOCATION_TYPE_FROM_DTO[dto.type] ?? 'Head Office',
    addressLine: dto.address_line,
    city: dto.city,
    stateProvince: dto.state_province,
    country: dto.country,
    postalCode: dto.postal_code,
    contactNumber: dto.contact_number,
    isPrimary: dto.is_primary,
  }
}

export function fromLocationInput(input: LocationInput) {
  return {
    name: input.name,
    type: LOCATION_TYPE_TO_DTO[input.type],
    address_line: input.addressLine,
    city: input.city,
    state_province: input.stateProvince,
    country: input.country,
    postal_code: input.postalCode,
    contact_number: input.contactNumber,
  }
}

export function toDepartment(dto: DepartmentProfileDTO): Department {
  return {
    id: dto.token,
    organizationId: dto.organization_id,
    locationId: dto.location_id,
    name: dto.name,
    description: dto.description,
  }
}
