import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from '@/components/ui/toast-store'
import { SHOW_ERRORS_INLINE } from '@/lib/queryClient'
import { rbacApi } from '../api/rbacApi'
import type { AddMemberInput, InvitationInput, RoleInput } from '../types'
import { groupByModule } from '../utils/permissions'

export const rbacKeys = {
  all: ['rbac'] as const,
  catalog: () => [...rbacKeys.all, 'catalog'] as const,
  roles: () => [...rbacKeys.all, 'roles'] as const,
  members: () => [...rbacKeys.all, 'members'] as const,
  invitations: () => [...rbacKeys.all, 'invitations'] as const,
}

const saved = (title: string) => toast({ title, variant: 'success' })

// --- Catalog -------------------------------------------------------------------

/** The modules roles can grant access to, grouped by module. It only changes with a deploy. */
export function usePermissionCatalog() {
  return useQuery({
    queryKey: rbacKeys.catalog(),
    queryFn: rbacApi.catalog,
    select: groupByModule,
    staleTime: Infinity,
  })
}

// --- Roles ---------------------------------------------------------------------

export function useRoles() {
  return useQuery({ queryKey: rbacKeys.roles(), queryFn: rbacApi.listRoles })
}

export function useSaveRole() {
  const qc = useQueryClient()
  return useMutation({
    ...SHOW_ERRORS_INLINE,
    /** `roleId: null` creates a role. */
    mutationFn: ({ roleId, input }: { roleId: string | null; input: RoleInput }) =>
      roleId ? rbacApi.updateRole(roleId, input) : rbacApi.createRole(input),
    onSuccess: (_role, { roleId }) => {
      saved(roleId ? 'Role updated' : 'Role created')
      return qc.invalidateQueries({ queryKey: rbacKeys.roles() })
    },
  })
}

export function useDeleteRole() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (roleId: string) => rbacApi.deleteRole(roleId),
    onSuccess: () => {
      saved('Role deleted')
      return qc.invalidateQueries({ queryKey: rbacKeys.roles() })
    },
  })
}

// --- Members -------------------------------------------------------------------

// Members and invitations change when an invitee accepts, from another
// browser, so these two refresh whenever the owner comes back to the tab.
export function useMembers() {
  return useQuery({ queryKey: rbacKeys.members(), queryFn: rbacApi.listMembers, refetchOnWindowFocus: true })
}

/**
 * Saves a member's access in one go: placement (when it changed) then roles.
 * The two endpoints are separate, so a placement saved before a roles
 * failure stays saved; the list reloads either way.
 */
export function useSaveMemberAccess() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (args: { memberId: string; departmentIds: string[] | null; roleIds: string[] | null }) => {
      if (args.departmentIds) await rbacApi.setMemberPlacement(args.memberId, args.departmentIds)
      if (args.roleIds) await rbacApi.setMemberRoles(args.memberId, args.roleIds)
    },
    onSuccess: () => saved('Access updated'),
    onSettled: () => qc.invalidateQueries({ queryKey: rbacKeys.members() }),
  })
}

/** Adds someone at once, without an emailed link. A pending invitation for them is revoked by the server. */
export function useAddMember() {
  const qc = useQueryClient()
  return useMutation({
    ...SHOW_ERRORS_INLINE,
    mutationFn: (input: AddMemberInput) => rbacApi.addMember(input),
    onSuccess: ({ member, existingAccount }) => {
      toast({
        title: `${member.user.userName || member.user.email} added`,
        description: existingAccount
          ? 'They already had an account, so they sign in with their own password.'
          : 'Share the email and password with them so they can sign in.',
        variant: 'success',
      })
      return Promise.all([
        qc.invalidateQueries({ queryKey: rbacKeys.members() }),
        qc.invalidateQueries({ queryKey: rbacKeys.invitations() }),
      ])
    },
  })
}

export function useSetMemberStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ memberId, active }: { memberId: string; active: boolean }) =>
      active ? rbacApi.enableMember(memberId) : rbacApi.disableMember(memberId),
    onSuccess: (_res, { active }) => {
      saved(active ? 'User reactivated' : 'User deactivated')
      return qc.invalidateQueries({ queryKey: rbacKeys.members() })
    },
  })
}

// --- Invitations ---------------------------------------------------------------

export function useInvitations() {
  return useQuery({ queryKey: rbacKeys.invitations(), queryFn: rbacApi.listInvitations, refetchOnWindowFocus: true })
}

export function useCreateInvitation() {
  const qc = useQueryClient()
  return useMutation({
    ...SHOW_ERRORS_INLINE,
    mutationFn: (input: InvitationInput) => rbacApi.createInvitation(input),
    onSuccess: (inv) => {
      saved(`Invitation sent to ${inv.email}`)
      return qc.invalidateQueries({ queryKey: rbacKeys.invitations() })
    },
  })
}

export function useResendInvitation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (invitationId: string) => rbacApi.resendInvitation(invitationId),
    onSuccess: () => {
      saved('Invitation sent again')
      return qc.invalidateQueries({ queryKey: rbacKeys.invitations() })
    },
  })
}

export function useRevokeInvitation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (invitationId: string) => rbacApi.revokeInvitation(invitationId),
    onSuccess: () => {
      saved('Invitation revoked')
      return qc.invalidateQueries({ queryKey: rbacKeys.invitations() })
    },
  })
}
