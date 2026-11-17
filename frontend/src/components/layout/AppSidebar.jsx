
import {
  Activity,
  BarChart3,
  Database,
  GitCompareArrows,
  LayoutDashboard,
  Network,
  ShieldCheck,
} from 'lucide-react'

import { Separator } from '@/components/ui/separator'

const navigation = [
  { title: 'Overview', icon: LayoutDashboard },
  { title: 'Shelters', icon: Database },
  { title: 'Synchronisation', icon: GitCompareArrows },
  { title: 'Network Simulation', icon: Network },
  { title: 'Results', icon: BarChart3 },
]

function AppSidebar({ activePage, setActivePage }) {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r bg-sidebar md:flex md:flex-col">
      <div className="flex h-16 items-center gap-3 px-6">
        <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <ShieldCheck className="size-5" />
        </div>

        <div>
          <h1 className="text-sm font-semibold">ShelterSync</h1>
          <p className="text-xs text-muted-foreground">
            Disaster response platform
          </p>
        </div>
      </div>

      <Separator />

      <div className="px-4 py-5">
        <p className="mb-3 px-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Workspace
        </p>

        <nav className="space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon
            const active = activePage === item.title

            return (
              <button
                key={item.title}
                type="button"
                onClick={() => setActivePage(item.title)}
                className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors ${
                  active
                    ? 'bg-sidebar-accent font-medium text-sidebar-accent-foreground'
                    : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                }`}
              >
                <Icon className="size-4" />
                {item.title}
              </button>
            )
          })}
        </nav>
      </div>

      <div className="mt-auto p-4">
        <Separator className="mb-4" />

        <div className="flex items-center gap-2 px-2">
          <Activity className="size-4 text-muted-foreground" />
          <span className="text-xs text-muted-foreground">
            MSc research prototype
          </span>
        </div>
      </div>
    </aside>
  )
}

export default AppSidebar
