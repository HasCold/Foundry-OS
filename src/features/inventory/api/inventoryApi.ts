import { mockNetwork } from '@/lib/mock-async'
import { useMrpStore } from '../store/mrpStore'
import { authorize } from '@/features/rbac/api/authorize'

export const inventoryApi = {

  runMrp: () =>
    mockNetwork(() => {
      authorize('inventory', 'write')
      return useMrpStore.getState().runSimulation()
    }, { delay: 1100 }),
}
