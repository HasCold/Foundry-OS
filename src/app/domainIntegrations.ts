import { appEvents } from '@/lib/appEvents'
import { useFinanceStore } from '@/features/finance/store/financeStore'
import { useInventoryStore } from '@/features/inventory/store/inventoryStore'

/** Wires cross-module reactions (e.g. a PO approval books a ledger entry). Call once at startup. */
export function registerDomainIntegrations() {
  appEvents.on('po.approved', ({ po }) => {
    useFinanceStore.getState().recordPoApproved(po)
  })

  appEvents.on('po.receiptRecorded', ({ po, receipt }) => {
    useFinanceStore.getState().recordPoReceipt(po, receipt)
  })

  appEvents.on('production.completed', ({ order }) => {
    useFinanceStore.getState().recordProductionCompleted(order)
  })

  appEvents.on('quality.holdResolved', ({ hold, decision }) => {
    if (decision !== 'approved' || hold.disposition !== 'scrap') return
    // The hold only carries a product name and quantity — look up its unit
    // cost from Inventory so the write-off is booked at a real dollar value.
    const item = useInventoryStore.getState().items.find((i) => i.name === hold.productName)
    useFinanceStore.getState().recordQualityScrap(hold, item?.unitCost ?? 0)
  })
}
