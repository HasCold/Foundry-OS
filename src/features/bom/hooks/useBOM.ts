import { useMutation } from '@tanstack/react-query'
import type { BomNode } from '@/types'
import { useBomStore } from '../store/bomStore'
import { bomApi } from '../api/bomApi'
import { rollupTree } from '../utils/costingEngine'
import { toast } from '@/components/ui/toast-store'

export function useBOM() {
  const trees = useBomStore((s) => s.trees)
  const selectedTreeId = useBomStore((s) => s.selectedTreeId)
  const setSelectedTreeId = useBomStore((s) => s.setSelectedTreeId)

  const selectedTree = trees.find((t) => t.id === selectedTreeId) ?? trees[0]
  const rollups = selectedTree ? rollupTree(selectedTree) : new Map()
  const rootRollup = selectedTree ? rollups.get(selectedTree.id) : undefined

  const updateNodeMutation = useMutation({
    mutationFn: bomApi.updateNode,
  })

  const addNodeMutation = useMutation({
    mutationFn: bomApi.addNode,
    onSuccess: () => {
      toast({ title: 'Component added', variant: 'success' })
    },
  })

  const removeNodeMutation = useMutation({
    mutationFn: bomApi.removeNode,
    onSuccess: () => {
      toast({ title: 'Component removed', variant: 'default' })
    },
  })

  return {
    trees,
    selectedTree,
    selectedTreeId,
    setSelectedTreeId,
    rollups,
    rootRollup,
    updateNode: (nodeId: string, patch: Partial<BomNode>) =>
      selectedTree && updateNodeMutation.mutate({ treeId: selectedTree.id, nodeId, patch }),
    addNode: (parentId: string, node: BomNode) =>
      selectedTree && addNodeMutation.mutate({ treeId: selectedTree.id, parentId, node }),
    removeNode: (nodeId: string) => selectedTree && removeNodeMutation.mutate({ treeId: selectedTree.id, nodeId }),
    isSaving: updateNodeMutation.isPending || addNodeMutation.isPending || removeNodeMutation.isPending,
  }
}
