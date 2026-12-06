import { Plus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { EMPTY_PLACEMENT, type Placement } from './placement'
import { PlacementPicker } from './PlacementPicker'

interface PlacementListProps {
  value: Placement[]
  onChange: (next: Placement[]) => void
  /** The server's message for department_ids, shown under the list. */
  error?: string
}

/** One organization → location → department row per place the person works, with rows to add and remove. */
export function PlacementList({ value, onChange, error }: PlacementListProps) {
  const update = (index: number, next: Placement) => onChange(value.map((p, i) => (i === index ? next : p)))
  const remove = (index: number) => onChange(value.filter((_, i) => i !== index))

  return (
    <div className="space-y-3">
      {value.map((placement, index) => (
        <div key={index} className="flex items-end gap-2">
          <div className="flex-1">
            <PlacementPicker value={placement} onChange={(next) => update(index, next)} />
          </div>
          {value.length > 1 && (
            <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)} aria-label="Remove this placement">
              <X />
            </Button>
          )}
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={() => onChange([...value, EMPTY_PLACEMENT])}>
        <Plus />
        Add another organization
      </Button>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}
