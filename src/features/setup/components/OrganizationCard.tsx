import { Building } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { INDUSTRY_TYPES } from '@/features/auth/types'
import { Can } from '@/features/rbac/components/Can'
import { camelFormErrorsOf } from '@/lib/api'
import { DEFAULT_TIME_ZONE, TIME_ZONES } from '@/lib/timeZones'
import { useCreateOrganization, useUpdateOrganization } from '../hooks/useSetup'
import { useEditableForm } from '../hooks/useEditableForm'
import { BASE_CURRENCIES, type Organization, type OrganizationProfile, type SetupFieldDef } from '../types'
import { SetupFieldGrid } from './SetupFieldGrid'
import { EditActions } from './EditActions'

const PROFILE_FIELDS: SetupFieldDef<OrganizationProfile>[] = [
  { key: 'name', label: 'Organization Name' },
  { key: 'code', label: 'Organization Code' },
  { kind: 'select', key: 'industry', label: 'Industry', options: INDUSTRY_TYPES.map((type) => ({ value: type, label: type })) },
  { kind: 'dateRange', key: 'fiscalYearStart', endKey: 'fiscalYearEnd', label: 'Fiscal Year' },
  { kind: 'select', key: 'baseCurrency', label: 'Base Currency', options: BASE_CURRENCIES.map((c) => ({ value: c.code, label: c.label })) },
  { kind: 'searchSelect', key: 'timeZone', label: 'Time Zone', options: TIME_ZONES, searchPlaceholder: 'Search time zones…' },
]

const year = new Date().getFullYear()

/** Starting values for a brand-new organization — sensible defaults, blank identity. */
const NEW_ORGANIZATION: OrganizationProfile = {
  name: '',
  code: '',
  industry: INDUSTRY_TYPES[0],
  fiscalYearStart: `${year}-01-01`,
  fiscalYearEnd: `${year}-12-31`,
  baseCurrency: 'USD',
  timeZone: DEFAULT_TIME_ZONE,
}

interface OrganizationCardProps {
  /** `null` renders the create form for a new organization. */
  organization: Organization | null
  onCreated: (organizationId: string) => void
  /** Omit when creating can't be cancelled (the first organization, at onboarding). */
  onCancelCreate?: () => void
}

/**
 * One organization's profile with its own Edit / Save. Organizations can't be
 * deleted: members are placed in their departments.
 */
export function OrganizationCard({ organization, onCreated, onCancelCreate }: OrganizationCardProps) {
  const create = useCreateOrganization()
  const update = useUpdateOrganization()
  const isNew = organization === null
  const saved: OrganizationProfile = organization ?? NEW_ORGANIZATION
  const form = useEditableForm(saved, { startInEditMode: isNew })

  // ISO yyyy-MM-dd strings compare correctly as plain strings.
  const { name, code, fiscalYearStart, fiscalYearEnd } = form.values
  const isValid = Boolean(name.trim() && code.trim() && fiscalYearStart && fiscalYearEnd) && fiscalYearStart < fiscalYearEnd

  const save = () =>
    isNew
      ? create.mutate(form.values, { onSuccess: (created) => onCreated(created.id) })
      : update.mutate({ organizationId: organization.id, profile: form.values }, { onSuccess: form.cancelEditing })
  const cancel = () => {
    update.reset()
    form.cancelEditing()
  }

  const { fields, message } = camelFormErrorsOf(isNew ? create.error : update.error)

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Building className="h-5 w-5" />
          </div>
          <div>
            <CardTitle>{isNew ? 'New Organization' : 'Organization Information'}</CardTitle>
            <CardDescription className="mt-1">
              {isNew ? 'Set up a business under this company. You can add its locations once it is saved.' : 'General settings and preferences for this organization.'}
            </CardDescription>
          </div>
        </div>
        <Can resource="setup.companyProfile" action="write">
          <div className="flex shrink-0 items-center gap-2">
            <EditActions
              isEditing={form.isEditing}
              // A new organization only needs to be valid; an existing one also needs a change to save.
              isDirty={isValid && (isNew || form.isDirty)}
              isSaving={create.isPending || update.isPending}
              onEdit={form.startEditing}
              onCancel={isNew ? onCancelCreate : cancel}
              onSave={save}
            />
          </div>
        </Can>
      </CardHeader>

      <CardContent className="space-y-4">
        {message && <p className="text-sm text-destructive">{message}</p>}
        <SetupFieldGrid
          fields={PROFILE_FIELDS}
          values={form.values}
          isEditing={form.isEditing}
          onChange={(key, value) => form.setField(key, value as OrganizationProfile[typeof key])}
          errors={form.isEditing ? fields : undefined}
        />
      </CardContent>
    </Card>
  )
}
