import { Building2 } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Can } from '@/features/rbac/components/Can'
import { camelFormErrorsOf, formErrorsOf } from '@/lib/api'
import { useBusinessDetails, useUpdateBusinessDetails } from '../hooks/useSetup'
import { useEditableForm } from '../hooks/useEditableForm'
import type { BusinessDetails, Organization, SetupFieldDef } from '../types'
import { SetupFieldGrid } from './SetupFieldGrid'
import { EditActions } from './EditActions'

const BUSINESS_FIELDS: SetupFieldDef<BusinessDetails>[] = [
  { key: 'legalBusinessName', label: 'Legal Business Name' },
  { key: 'businessType', label: 'Business Type' },
  { key: 'registrationNumber', label: 'Registration Number' },
  { key: 'taxIdentificationNumber', label: 'NTN (Tax ID)' },
  { key: 'salesTaxRegistrationNumber', label: 'STRN (Sales Tax Registration No.)' },
  { key: 'businessEmail', label: 'Business Email' },
  { key: 'contactNumber', label: 'Contact Number' },
  { key: 'website', label: 'Website' },
]

const BLANK: BusinessDetails = {
  legalBusinessName: '',
  businessType: '',
  registrationNumber: '',
  taxIdentificationNumber: '',
  salesTaxRegistrationNumber: '',
  businessEmail: '',
  contactNumber: '',
  website: '',
}

/** One organization's business details, with its own Edit / Save. */
export function BusinessDetailsCard({ organization }: { organization: Organization }) {
  const query = useBusinessDetails(organization.id)
  const update = useUpdateBusinessDetails(organization.id)
  const form = useEditableForm(query.data ?? BLANK)
  // A newly created organization starts with every field blank.
  const isEmpty = Object.values(form.values).every((value) => !value.trim())
  // Saving replaces every field, so editing is only safe once the current details are in.
  const isLoaded = query.isSuccess
  const cancel = () => {
    update.reset()
    form.cancelEditing()
  }
  const { fields, message } = camelFormErrorsOf(update.error)

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <CardTitle>Business Information</CardTitle>
            <CardDescription className="mt-1">
              {query.isPending
                ? 'Loading…'
                : query.isError
                ? `Couldn't load the details: ${formErrorsOf(query.error).message}`
                : isEmpty && !form.isEditing
                ? `No details yet for ${organization.name} — click Edit to add them.`
                : `Registration and contact information for ${organization.name}.`}
            </CardDescription>
          </div>
        </div>
        <Can resource="setup.businessDetails" action="write">
          <div className={!isLoaded ? 'pointer-events-none flex shrink-0 items-center gap-2 opacity-50' : 'flex shrink-0 items-center gap-2'}>
            <EditActions
              isEditing={form.isEditing}
              isDirty={form.isDirty}
              isSaving={update.isPending}
              onEdit={form.startEditing}
              onCancel={cancel}
              onSave={() => update.mutate(form.values, { onSuccess: form.cancelEditing })}
            />
          </div>
        </Can>
      </CardHeader>

      <CardContent className="space-y-4">
        {message && <p className="text-sm text-destructive">{message}</p>}
        <SetupFieldGrid
          fields={BUSINESS_FIELDS}
          values={form.values}
          isEditing={form.isEditing}
          onChange={(key, value) => form.setField(key, value)}
          errors={form.isEditing ? fields : undefined}
        />
      </CardContent>
    </Card>
  )
}
