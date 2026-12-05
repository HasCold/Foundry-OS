import type { InputHTMLAttributes, ReactNode } from 'react'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

// Building blocks shared by every auth screen, so they look and behave the
// same: dark inputs, an inline field error, one alert line, one submit button.

interface AuthFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  /** The server's message for this field, shown under the input. */
  error?: string
  /** Rendered at the right of the label row (e.g. "Forgot password?"). */
  aside?: ReactNode
}

export function AuthField({ label, error, aside, id, className, ...input }: AuthFieldProps) {
  const fieldId = id ?? input.name
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <Label htmlFor={fieldId} className="text-slate-300">
          {label}
        </Label>
        {aside}
      </div>
      <Input
        id={fieldId}
        aria-invalid={Boolean(error)}
        className={cn(
          'border-slate-700 bg-slate-800 text-white placeholder:text-slate-500',
          error && 'border-red-500/70',
          className,
        )}
        {...input}
      />
      {error && <p className="text-xs text-red-400">{capitalize(error)}</p>}
    </div>
  )
}

const ALERT_TONES = {
  error: 'bg-red-500/10 text-red-400',
  success: 'bg-emerald-500/10 text-emerald-400',
  info: 'border border-slate-800 bg-slate-800/50 text-slate-300',
} as const

export function AuthAlert({ tone = 'error', children }: { tone?: keyof typeof ALERT_TONES; children: ReactNode }) {
  return <p className={cn('rounded-md px-3 py-2 text-sm', ALERT_TONES[tone])}>{children}</p>
}

export function AuthSubmit({ pending, children }: { pending: boolean; children: ReactNode }) {
  return (
    <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-500" disabled={pending}>
      {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      {children}
    </Button>
  )
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1)
}
