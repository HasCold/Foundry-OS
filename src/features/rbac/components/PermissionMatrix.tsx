import { Loader2 } from 'lucide-react'
import { Checkbox } from '@/components/ui/checkbox'
import { formErrorsOf } from '@/lib/api'
import { cn } from '@/lib/utils'
import { usePermissionCatalog } from '../hooks/useAccessControl'
import { ACTION_HINTS, ACTION_LABELS, PERMISSION_ACTIONS, type Permission } from '../types'
import { toPermission, togglePermission } from '../utils/permissions'

interface PermissionMatrixProps {
  value: Iterable<Permission>
  /** Omit to render the matrix read-only. */
  onChange?: (next: Permission[]) => void
}

/**
 * Modules × actions grid for a role's permissions, built from the backend's
 * catalog. Actions a module doesn't support render as a dash, so it's clear
 * they don't exist rather than being switched off. Each action is ticked on
 * its own: write or delete never ticks read.
 */
export function PermissionMatrix({ value, onChange }: PermissionMatrixProps) {
  const catalog = usePermissionCatalog()
  const granted = new Set(value)
  const readOnly = !onChange

  if (catalog.isPending) return <Loader2 className="mx-auto my-6 h-5 w-5 animate-spin text-muted-foreground" />
  if (catalog.isError) return <p className="text-sm text-destructive">{formErrorsOf(catalog.error).message}</p>

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/50 text-xs text-muted-foreground">
            <th className="px-3 py-2 text-left font-medium">Module / Screen</th>
            {PERMISSION_ACTIONS.map((action) => (
              <th key={action} className="w-28 px-2 py-2 text-center font-medium">
                {ACTION_LABELS[action]}
                <span className="block text-[10px] font-normal text-muted-foreground/70">{ACTION_HINTS[action]}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {catalog.data.map((module) => [
            <tr key={module.module} className="border-b border-border bg-muted/20">
              <td colSpan={PERMISSION_ACTIONS.length + 1} className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                {module.module}
              </td>
            </tr>,
            ...module.resources.map((resource) => (
              <tr key={resource.resource} className="border-b border-border last:border-0">
                <td className="px-3 py-2 pl-6 text-foreground">{resource.label}</td>
                {PERMISSION_ACTIONS.map((action) => {
                  const supported = resource.actions.includes(action)
                  const checked = granted.has(toPermission(resource.resource, action))
                  return (
                    <td key={action} className="px-2 py-2 text-center">
                      {supported ? (
                        <Checkbox
                          checked={checked}
                          disabled={readOnly}
                          aria-label={`${ACTION_LABELS[action]} ${resource.label}`}
                          onCheckedChange={(next) =>
                            onChange?.(togglePermission([...granted], resource.resource, action, next === true))
                          }
                          className={cn('align-middle', readOnly && 'disabled:opacity-100')}
                        />
                      ) : (
                        <span className="text-muted-foreground/50">—</span>
                      )}
                    </td>
                  )
                })}
              </tr>
            )),
          ])}
        </tbody>
      </table>
    </div>
  )
}
