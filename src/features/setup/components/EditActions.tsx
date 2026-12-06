import { Loader2, Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface EditActionsProps {
  isEditing: boolean
  canSave: boolean
  isSaving: boolean
  disabled?: boolean
  onEdit: () => void
  /** Omit to hide Cancel (a form that must be completed). */
  onCancel?: () => void
  onSave: () => void
}

/** Edit button in view mode; Cancel + Save while editing. */
export function EditActions({ isEditing, canSave, isSaving, disabled, onEdit, onCancel, onSave }: EditActionsProps) {
  if (!isEditing) {
    return (
      <Button variant="outline" size="sm" onClick={onEdit} disabled={disabled}>
        <Pencil />
        Edit
      </Button>
    )
  }

  return (
    <>
      {onCancel && (
        <Button variant="ghost" size="sm" onClick={onCancel} disabled={isSaving}>
          Cancel
        </Button>
      )}
      <Button size="sm" onClick={onSave} disabled={!canSave || isSaving}>
        {isSaving && <Loader2 className="animate-spin" />}
        Save changes
      </Button>
    </>
  )
}
