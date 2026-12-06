import { useEffect, useRef } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Building2 } from 'lucide-react'
import { usePermissions } from '@/features/rbac/hooks/usePermissions'
import { useOrganizations } from '../hooks/useSetup'

export const COMPANY_PROFILE_PATH = '/setup/company-profile'

export function OrganizationOnboarding() {
  const { can } = usePermissions()
  const canSeeOrganizations = can('setup.companyProfile', 'read')
  const organizations = useOrganizations({ enabled: canSeeOrganizations })
  const hasNone = organizations.data?.length === 0
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const sentToProfile = useRef(false)

  useEffect(() => {
    if (hasNone && !sentToProfile.current) {
      sentToProfile.current = true
      if (pathname !== COMPANY_PROFILE_PATH) navigate(COMPANY_PROFILE_PATH, { replace: true })
    }
  }, [hasNone, pathname, navigate])

  return (
    <>
      {hasNone && pathname !== COMPANY_PROFILE_PATH && <NoOrganizationBanner canCreate={can('setup.companyProfile', 'write')} />}
      <Outlet />
    </>
  )
}

function NoOrganizationBanner({ canCreate }: { canCreate: boolean }) {
  return (
    <div className="mb-5 flex flex-wrap items-center gap-3 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm">
      <Building2 className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
      <p className="flex-1 text-foreground">
        Your company has no organization yet, so this page may have nothing to show.
        {!canCreate && ' Ask the company owner to set one up.'}
      </p>
      {canCreate && (
        <Link to={COMPANY_PROFILE_PATH} className="font-medium text-primary hover:underline">
          Create organization
        </Link>
      )}
    </div>
  )
}
