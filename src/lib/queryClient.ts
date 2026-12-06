import { MutationCache, QueryClient } from '@tanstack/react-query'
import { toast } from '@/components/ui/toast-store'
import { isApiError, isSessionEnding } from '@/lib/api'

/**
 * The app's one QueryClient. It lives outside React so the session layer can
 * clear every cached query when the user signs out — the next user must
 * never see the previous one's data.
 */
export const queryClient = new QueryClient({
  // One place that surfaces every failed mutation, so no feature hook can
  // forget to. A mutation that shows its error inline (forms with field
  // errors) opts out with `meta: { silent: true }`.
  mutationCache: new MutationCache({
    onError: (err, _vars, _ctx, mutation) => {
      if (mutation.meta?.silent) return
      // The session just ended; the account-status screen explains why.
      if (isSessionEnding(err)) return
      toast({ title: "Couldn't complete that", description: err.message, variant: 'destructive' })
    },
  }),
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      // A 4xx won't change by asking again; only network blips and 5xx do.
      retry: (failureCount, err) => failureCount < 1 && !(isApiError(err) && err.status >= 400 && err.status < 500),
    },
    mutations: { retry: 0 },
  },
})

/** Spread into a mutation whose form shows its own errors, instead of the global toast. */
export const SHOW_ERRORS_INLINE = { meta: { silent: true } } as const

declare module '@tanstack/react-query' {
  interface Register {
    mutationMeta: { silent?: boolean }
  }
}
