import { NavLink } from 'react-router-dom'
import { Factory } from 'lucide-react'
import { cn } from '@/lib/utils'
import { PAGE_SECTIONS, type AppPage } from '@/app/pages'
import { usePermissions } from '@/features/rbac/hooks/usePermissions'

export function Sidebar() {
  const { can, isSuperUser } = usePermissions()
  const isVisible = (page: AppPage) => (page.access === 'super-user' ? isSuperUser : can(page.access))
  const sections = PAGE_SECTIONS.map((section) => ({ ...section, pages: section.pages.filter(isVisible) })).filter(
    (section) => section.pages.length > 0,
  )

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground">
      <div className="flex items-center gap-2.5 border-b border-sidebar-border px-4 py-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground shadow-md shadow-sidebar-primary/20">
          <Factory className="h-5 w-5" />
        </div>
        <div>
          <p className="text-[15px] font-bold leading-tight tracking-tight text-sidebar-foreground">
            FoundryOS
          </p>
          <p className="text-[10.5px] uppercase tracking-wider text-sidebar-muted-foreground">
            Manufacturing Platform
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4 scrollbar-thin">
        {sections.map((section) => (
          <div key={section.label}>
            <p className="mb-1.5 px-2 text-[10px] font-semibold uppercase tracking-wider text-sidebar-muted-foreground">
              {section.label}
            </p>
            <div className="space-y-0.5">
              {section.pages.map((page) => (
                <NavLink
                  key={page.path}
                  to={page.path}
                  end={page.path === '/'}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-sidebar-accent text-sidebar-accent-foreground [&>svg]:text-sidebar-primary'
                        : 'text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                    )
                  }
                >
                  <page.icon className="h-4 w-4 shrink-0" />
                  {page.label}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-sidebar-border p-3">
        <div className="rounded-lg bg-sidebar-accent p-3 text-xs text-sidebar-muted-foreground">
          <p className="font-medium text-sidebar-foreground">Demo data</p>
          <p className="mt-0.5">
            Setup and user administration are live. Operations, quality, sourcing and finance still show sample data.
          </p>
        </div>
      </div>
    </aside>
  )
}
