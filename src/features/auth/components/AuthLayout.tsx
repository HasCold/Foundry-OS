import type { ReactNode } from 'react'
import { Factory } from 'lucide-react'

interface AuthLayoutProps {
  title: string
  description?: string
  children: ReactNode
}

/**
 * Shared shell for every screen in the auth flow (login, sign-up, verify,
 * forgot password). Centers a single card on a dark industrial gradient so
 * the FoundryOS brand is established before the user ever reaches the app.
 */
export function AuthLayout({ title, description, children }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background bg-[radial-gradient(circle_at_top,_rgba(99,102,241,0.14),_transparent_55%)] p-4">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-lg shadow-primary/30">
            <Factory className="h-5 w-5" />
          </div>
          <div className="text-left">
            <p className="text-lg font-bold leading-tight tracking-tight text-foreground">FoundryOS</p>
            <p className="text-[11px] uppercase tracking-widest text-muted-foreground">Manufacturing Execution Platform</p>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card/80 p-6 shadow-xl backdrop-blur">
          <div className="mb-5">
            <h1 className="text-lg font-semibold text-foreground">{title}</h1>
            {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}
