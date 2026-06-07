import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import { Calendar, Bell, Search, Settings } from 'lucide-react'

interface DateRangeProps {
  value: { start: string; end: string }
  onChange: (r: { start: string; end: string }) => void
}

function DateRangePicker({ value, onChange }: DateRangeProps) {
  const presets = [
    { label: '近7天', days: 7 },
    { label: '近14天', days: 14 },
    { label: '近30天', days: 30 },
  ]

  const apply = (days: number) => {
    const end = new Date()
    const start = new Date(end.getTime() - (days - 1) * 86400000)
    onChange({
      start: start.toISOString().slice(0, 10),
      end: end.toISOString().slice(0, 10),
    })
  }

  return (
    <div className="flex items-center gap-2">
      {presets.map(p => (
        <button
          key={p.label}
          onClick={() => apply(p.days)}
          className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
            value.start &&
            new Date(value.end).getTime() - new Date(value.start).getTime() === (p.days - 1) * 86400000
              ? 'bg-primary-100 text-primary-700'
              : 'text-neutral-600 hover:bg-neutral-100'
          }`}
        >
          {p.label}
        </button>
      ))}
      <div className="ml-2 flex items-center gap-2 rounded-md border border-neutral-200 bg-white px-3 py-1.5 text-xs text-neutral-600">
        <Calendar className="h-3.5 w-3.5" />
        <span>{value.start} ~ {value.end}</span>
      </div>
    </div>
  )
}

export default function Layout() {
  const [range, setRange] = useState(() => {
    const end = new Date('2026-06-07')
    const start = new Date(end.getTime() - 13 * 86400000)
    return { start: start.toISOString().slice(0, 10), end: end.toISOString().slice(0, 10) }
  })

  return (
    <div className="flex h-full w-full">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex h-16 items-center justify-between border-b border-neutral-200 bg-white px-6">
          <DateRangePicker value={range} onChange={setRange} />
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                placeholder="搜索运单、线路..."
                className="h-9 w-64 rounded-lg border border-neutral-200 bg-neutral-50 pl-9 pr-3 text-sm outline-none focus:border-primary-500 focus:bg-white"
              />
            </div>
            <button className="flex h-9 w-9 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100">
              <Bell className="h-4 w-4" />
            </button>
            <button className="flex h-9 w-9 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100">
              <Settings className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 pl-2 border-l border-neutral-200">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-100 text-xs font-medium text-primary-700">
                OP
              </div>
              <span className="text-sm font-medium text-neutral-700">运营分析师</span>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto bg-neutral-50 p-6">
          <Outlet context={{ range }} />
        </main>
      </div>
    </div>
  )
}
