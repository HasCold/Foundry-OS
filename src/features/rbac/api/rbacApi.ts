import { api, type MessageResponse } from '@/lib/api'
import type { InvitationInput, RoleInput } from '../types'
import type { CatalogResourceDTO, InvitationProfileDTO, MemberProfileDTO, RoleProfileDTO } from './dto'
import { fromPermissions, toCatalogResource, toInvitation, toMember, toRole } from './mappers'

// Access control. Everything except the catalog is for the super user only;
// the API enforces that.

const id = (value: string) => encodeURIComponent(value)

const roleBody = (input: RoleInput) => ({
  name: input.name,
  description: input.description,
  permissions: fromPermissions(input.permissions),
})

export const rbacApi = {
  catalog: async () =>
    (await api.get<{ resources: CatalogResourceDTO[] }>('/permissions/catalog')).resources.map(toCatalogResource),

  listRoles: async () => (await api.get<{ roles: RoleProfileDTO[] }>('/roles')).roles.map(toRole),
  createRole: async (input: RoleInput) => toRole(await api.post<RoleProfileDTO>('/roles', roleBody(input))),
  updateRole: async (roleId: string, input: RoleInput) => toRole(await api.put<RoleProfileDTO>(`/roles/${id(roleId)}`, roleBody(input))),
  deleteRole: (roleId: string) => api.delete<MessageResponse>(`/roles/${id(roleId)}`),

  listMembers: async () => (await api.get<{ members: MemberProfileDTO[] }>('/members')).members.map(toMember),
  setMemberRoles: (memberId: string, roleIds: string[]) =>
    api.put<MessageResponse>(`/members/${id(memberId)}/roles`, { role_ids: roleIds }),
  setMemberPlacement: (memberId: string, departmentIds: string[]) =>
    api.put<MessageResponse>(`/members/${id(memberId)}/placement`, { department_ids: departmentIds }),
  disableMember: (memberId: string) => api.post<MessageResponse>(`/members/${id(memberId)}/disable`),
  enableMember: (memberId: string) => api.post<MessageResponse>(`/members/${id(memberId)}/enable`),

  listInvitations: async () =>
    (await api.get<{ invitations: InvitationProfileDTO[] }>('/invitations')).invitations.map(toInvitation),
  createInvitation: async (input: InvitationInput) =>
    toInvitation(
      await api.post<InvitationProfileDTO>('/invitations', {
        email: input.email,
        department_ids: input.departmentIds,
        role_ids: input.roleIds,
      }),
    ),
  resendInvitation: (invitationId: string) => api.post<MessageResponse>(`/invitations/${id(invitationId)}/resend`),
  revokeInvitation: (invitationId: string) => api.post<MessageResponse>(`/invitations/${id(invitationId)}/revoke`),
}
