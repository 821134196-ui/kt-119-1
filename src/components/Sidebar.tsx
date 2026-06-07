import { NavLink } from 'react-router-dom'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard,
  Map,
  GitBranch,
  Scale,
  AlertTriangle,
  FileText,
  Truck,
} from 'lucide-react'

const items = [
  { to: '/', label: '运营总览', icon: LayoutDashboard },
  { to: '/routes', label: '线路分析', icon: GitBranch },
  { to: '/map', label: '地图与OD', icon: Map },
  { to: '/compare', label: '对比分析', icon: Scale },
  { to: '/alerts', label: '预警中心', icon: AlertTriangle },
  { to: '/report', label: '运营周报', icon: FileText },
]

export default function Sidebar() {
  return (
    <aside className="flex h-full w-60 flex-col border-r border-neutral-200 bg-white">
      <div className="flex items-center gap-3 px-5 py-5 border-b border-neutral-200">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-600 text-white">
          <Truck className="h-5 w-5" />
        </div>
        <div>
          <div className="text-sm font-semibold text-neutral-900">物流时效平台</div>
          <div className="text-xs text-neutral-500">Logistics Analytics</div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary-50 text-primary-700'
                  : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900',
              )
            }
          >
            <Icon className="h-4 w-4" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-neutral-200 p-4">
        <div className="rounded-lg bg-neutral-50 p-3">
          <div className="text-xs font-medium text-neutral-700">数据更新</div>
          <div className="mt-1 text-xs text-neutral-500">最近更新：刚刚</div>
          <div className="mt-2 flex items-center gap-1 text-xs">
            <span className="h-2 w-2 rounded-full bg-success-500"></span>
            <span className="text-neutral-600">数据源正常</span>
          </div>
        </div>
      </div>
    </aside>
  )
}
