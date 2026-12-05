import type { CatalogModule, CatalogResource, Permission, PermissionAction } from '../types'

export function toPermission(resource: string, action: PermissionAction): Permission {
  return `${resource}:${action}`
}

/**
 * Grants or revokes one action. Actions are independent, exactly as the
 * backend treats them: ticking write or delete does not tick read.
 */
export function togglePermission(current: Permission[], resource: string, action: PermissionAction, granted: boolean): Permission[] {
  const target = toPermission(resource, action)
  const without = current.filter((p) => p !== target)
  return granted ? [...without, target] : without
}

/** Groups catalog resources by module, keeping the order the API sends them in. */
export function groupByModule(resources: CatalogResource[]): CatalogModule[] {
  const modules = new Map<string, CatalogResource[]>()
  for (const r of resources) modules.set(r.module, [...(modules.get(r.module) ?? []), r])
  return [...modules].map(([module, items]) => ({ module, resources: items }))
}
