import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useDepartments, useLocations, useOrganizations } from '@/features/setup/hooks/useSetup'
import type { Placement } from './placement'

interface PlacementPickerProps {
  value: Placement
  onChange: (next: Placement) => void
  /** The server's message for department_id, shown under the department select. */
  error?: string
}

/**
 * Organization → location → department, each list loaded for the one above
 * it. Changing a level clears the levels below, so the department always
 * belongs to the chosen location (the backend checks that too).
 */
export function PlacementPicker({ value, onChange, error }: PlacementPickerProps) {
  const organizations = useOrganizations()
  const locations = useLocations(value.organizationId)
  const departments = useDepartments(value.organizationId, value.locationId)

  const deptList = departments.data ?? []
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <Level
        label="Organization"
        value={value.organizationId}
        placeholder={organizations.isPending ? 'Loading…' : 'Select organization'}
        options={(organizations.data ?? []).map((o) => ({ value: o.id, label: o.name }))}
        onChange={(organizationId) => onChange({ organizationId, locationId: null, departmentId: null })}
      />
      <Level
        label="Location"
        value={value.locationId}
        disabled={!value.organizationId}
        placeholder={value.organizationId && locations.isPending ? 'Loading…' : 'Select location'}
        options={(locations.data ?? []).map((l) => ({ value: l.id, label: l.isPrimary ? `${l.name} (primary)` : l.name }))}
        onChange={(locationId) => onChange({ ...value, locationId, departmentId: null })}
      />
      <div className="space-y-1.5">
        <Level
          label="Department"
          value={value.departmentId}
          disabled={!value.locationId}
          placeholder={value.locationId && departments.isPending ? 'Loading…' : 'Select department'}
          options={deptList.map((d) => ({ value: d.id, label: d.name }))}
          onChange={(departmentId) => onChange({ ...value, departmentId })}
        />
        {value.locationId && !departments.isPending && deptList.length === 0 && (
          <p className="text-xs text-muted-foreground">No departments here yet. Add them in Company Profile → Locations.</p>
        )}
        {error && <p className="text-xs text-destructive">{error}</p>}
      </div>
    </div>
  )
}

interface LevelProps {
  label: string
  value: string | null
  options: { value: string; label: string }[]
  placeholder: string
  disabled?: boolean
  onChange: (value: string) => void
}

function Level({ label, value, options, placeholder, disabled, onChange }: LevelProps) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <Select value={value ?? ''} onValueChange={onChange} disabled={disabled || options.length === 0}>
        <SelectTrigger aria-label={label}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
