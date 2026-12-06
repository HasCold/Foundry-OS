import type { ReactNode } from 'react'
import {
  BarChart3,
  Boxes,
  Building2,
  Factory,
  Info,
  KeyRound,
  Landmark,
  LayoutDashboard,
  Network,
  ShieldCheck,
  ShoppingCart,
  Users,
  type LucideIcon,
} from 'lucide-react'
import type { ResourceKey } from '@/features/rbac/types'
import { AnalyticsPage } from '@/features/analytics/components/AnalyticsPage'
import { BomPage } from '@/features/bom/components/BomPage'
import { DashboardPage } from '@/features/dashboard/components/DashboardPage'
import { FinanceDashboardPage } from '@/features/finance/components/FinanceDashboardPage'
import { InventoryPage } from '@/features/inventory/components/InventoryPage'
import { ProcurementPage } from '@/features/procurement/components/ProcurementPage'
import { QualityPage } from '@/features/quality/components/QualityPage'
import { RolesPage } from '@/features/rbac/components/roles/RolesPage'
import { UsersPage } from '@/features/rbac/components/users/UsersPage'
import { SchedulerPage } from '@/features/scheduler/components/SchedulerPage'
import { BasicInfoPage } from '@/features/setup/components/BasicInfoPage'
import { BusinessDetailsPage } from '@/features/setup/components/BusinessDetailsPage'

export interface AppPage {
  path: string
  label: string
  icon: LucideIcon
  element: ReactNode
  /** Who may open it: `read` on an RBAC resource, or only the company's super user. */
  access: ResourceKey | 'super-user'
}

/**
 * Every signed-in page, grouped as the sidebar shows them. The router and the
 * sidebar are both built from this list, so a new page is added here only.
 */
export const PAGE_SECTIONS: { label: string; pages: AppPage[] }[] = [
  {
    label: 'Setup',
    pages: [
      { path: '/setup/company-profile', label: 'Company Profile', icon: Info, element: <BasicInfoPage />, access: 'setup.companyProfile' },
      { path: '/setup/business-details', label: 'Business Details', icon: Building2, element: <BusinessDetailsPage />, access: 'setup.businessDetails' },
    ],
  },
  {
    label: 'Overview',
    pages: [{ path: '/', label: 'Executive Dashboard', icon: LayoutDashboard, element: <DashboardPage />, access: 'dashboard' }],
  },
  {
    label: 'Utilities',
    pages: [
      { path: '/utilities/users', label: 'User Administration', icon: Users, element: <UsersPage />, access: 'super-user' },
      { path: '/utilities/roles', label: 'Roles', icon: KeyRound, element: <RolesPage />, access: 'super-user' },
    ],
  },
  {
    label: 'Engineering',
    pages: [{ path: '/bom', label: 'BOM & Costing Engine', icon: Network, element: <BomPage />, access: 'bom' }],
  },
  {
    label: 'Operations',
    pages: [
      { path: '/scheduler', label: 'Production Scheduler', icon: Factory, element: <SchedulerPage />, access: 'scheduler' },
      { path: '/inventory', label: 'Inventory & MRP', icon: Boxes, element: <InventoryPage />, access: 'inventory' },
    ],
  },
  {
    label: 'Quality & Sourcing',
    pages: [
      { path: '/quality', label: 'Quality Assurance', icon: ShieldCheck, element: <QualityPage />, access: 'quality' },
      { path: '/procurement', label: 'Procurement', icon: ShoppingCart, element: <ProcurementPage />, access: 'procurement' },
    ],
  },
  {
    label: 'Insights',
    pages: [
      { path: '/analytics', label: 'BI Analytics', icon: BarChart3, element: <AnalyticsPage />, access: 'analytics' },
      { path: '/finance', label: 'Finance & Ledger', icon: Landmark, element: <FinanceDashboardPage />, access: 'finance' },
    ],
  },
]

export const ALL_PAGES: AppPage[] = PAGE_SECTIONS.flatMap((section) => section.pages)
