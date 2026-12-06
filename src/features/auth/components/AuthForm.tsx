import { useState, type InputHTMLAttributes, type ReactNode } from 'react'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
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
  hint?: ReactNode
}

export function AuthField({ label, error, aside, hint, id, className, type, ...input }: AuthFieldProps) {
  const fieldId = id ?? input.name
  const isPassword = type === 'password'
  const [visible, setVisible] = useState(false)
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <Label htmlFor={fieldId} className="text-slate-300">
          {label}
        </Label>
        {aside}
      </div>
      <div className="relative">
        <Input
          id={fieldId}
          type={isPassword && visible ? 'text' : type}
          aria-invalid={Boolean(error)}
          className={cn(
            'border-slate-700 bg-slate-800 text-white placeholder:text-slate-500',
            isPassword && 'pr-10',
            error && 'border-red-500/70',
            className,
          )}
          {...input}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? 'Hide password' : 'Show password'}
            aria-pressed={visible}
            className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-slate-400 hover:text-slate-200 focus-visible:text-slate-200 focus-visible:outline-none"
          >
            {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>
      {error ? <p className="text-xs text-red-400">{capitalize(error)}</p> : hint && <p className="text-xs text-slate-400">{hint}</p>}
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

export const CHECK_SPAM_HINT = "Find the code in your email inbox. Not there? Check your spam or junk folder."

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1)
}
