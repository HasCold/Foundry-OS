// Wire shapes of the setup endpoints (/v1/organizations/…), as the API sends them.

export interface OrganizationProfileDTO {
  token: string
  name: string
  code: string
  industry: string
  fiscal_year_start: string
  fiscal_year_end: string
  base_currency: string
  time_zone: string
}

export interface BusinessDetailsDTO {
  organization_id: string
  legal_business_name: string
  business_type: string
  registration_number: string
  tax_identification_number: string
  sales_tax_registration_number: string
  business_email: string
  contact_number: string
  website: string
}

export type LocationTypeDTO =
  | 'LOCATION_TYPE_UNSPECIFIED'
  | 'LOCATION_TYPE_HEAD_OFFICE'
  | 'LOCATION_TYPE_MANUFACTURING_PLANT'
  | 'LOCATION_TYPE_WAREHOUSE'
  | 'LOCATION_TYPE_BRANCH_OFFICE'
  | 'LOCATION_TYPE_SALES_OFFICE'

export interface LocationProfileDTO {
  token: string
  organization_id: string
  name: string
  type: LocationTypeDTO
  address_line: string
  city: string
  state_province: string
  country: string
  postal_code: string
  contact_number: string
  is_primary: boolean
}

export interface DepartmentProfileDTO {
  token: string
  organization_id: string
  location_id: string
  name: string
  description: string
}
