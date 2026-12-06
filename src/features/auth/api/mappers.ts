import type { CompanyProfile, UserProfile, UserStatus } from '../types'
import type { CompanyProfileDTO, UserProfileDTO, UserStatusDTO } from './dto'

const USER_STATUS: Record<UserStatusDTO, UserStatus> = {
  USER_STATUS_UNSPECIFIED: 'disabled',
  USER_STATUS_PENDING_VERIFICATION: 'pending_verification',
  USER_STATUS_ACTIVE: 'active',
  USER_STATUS_DISABLED: 'disabled',
}

export function toUserProfile(dto: UserProfileDTO): UserProfile {
  return {
    id: dto.token,
    fullName: dto.full_name,
    email: dto.email,
    status: USER_STATUS[dto.status] ?? 'disabled',
    lastLoginAt: dto.last_login_at,
  }
}

export function toCompanyProfile(dto: CompanyProfileDTO): CompanyProfile {
  return {
    id: dto.token,
    name: dto.name,
    industry: dto.industry,
    isSuperUser: dto.is_super_user,
  }
}
