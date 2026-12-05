import { Link, Navigate, useLocation } from 'react-router-dom'
import { Clock, ShieldOff, UserX } from 'lucide-react'
import { useSession } from '../hooks/useAuth'
import type { AccountBlock } from '../types'
import { AuthLayout } from './AuthLayout'

const COPY: Record<AccountBlock, { title: string; body: string; icon: typeof Clock }> = {
  'pending-approval': {
    title: 'Waiting for approval',
    body: "Your company is being reviewed by FoundryOS. We'll email you as soon as it's approved — then you can sign in.",
    icon: Clock,
  },
  suspended: {
    title: 'Access suspended',
    body: "Your company's access to FoundryOS has been suspended. Contact FoundryOS support to restore it.",
    icon: ShieldOff,
  },
  'access-removed': {
    title: 'No access to this company',
    body: "You've been removed from this company, or your access was turned off. Ask its owner to restore it, or sign in to another company.",
    icon: UserX,
  },
}

/**
 * Shown when a company can't be entered: after verifying the email of a new
 * company, when sign-in is refused, or when a session ends because the
 * company was suspended. The reason comes from navigation state or the
 * session store.
 */
export function AccountStatusPage() {
  const { state } = useLocation() as { state: { block?: AccountBlock } | null }
  const { status, block: sessionBlock } = useSession()
  const block = state?.block ?? sessionBlock
  if (!block) return <Navigate to={status === 'signed-in' ? '/' : '/login'} replace />
  const { title, body, icon: Icon } = COPY[block]

  return (
    <AuthLayout title={title} description="">
      <div className="space-y-5 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-500/10 text-blue-400">
          <Icon className="h-6 w-6" />
        </div>
        <p className="text-sm text-slate-300">{body}</p>
        <Link to="/login" className="inline-block text-sm font-medium text-blue-400 hover:text-blue-300">
          Back to sign in
        </Link>
      </div>
    </AuthLayout>
  )
}
