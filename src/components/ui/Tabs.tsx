import { cn } from '@/lib/utils'
import { createContext, useContext, useState } from 'react'

interface TabsContextValue {
  value: string
  setValue: (v: string) => void
}

const TabsContext = createContext<TabsContextValue | null>(null)

export function Tabs({ defaultValue, value: controlled, onValueChange, children }: {
  defaultValue?: string
  value?: string
  onValueChange?: (v: string) => void
  children: React.ReactNode
}) {
  const [internal, setInternal] = useState(defaultValue ?? '')
  const value = controlled ?? internal
  const setValue = (v: string) => {
    if (controlled === undefined) setInternal(v)
    onValueChange?.(v)
  }
  return <TabsContext.Provider value={{ value, setValue }}>{children}</TabsContext.Provider>
}

export function TabsList({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div
      role="tablist"
      className={cn(
        'inline-flex h-10 items-center justify-center rounded-lg bg-neutral-100 p-1 text-neutral-600',
        className,
      )}
    >
      {children}
    </div>
  )
}

export function TabsTrigger({ value, active, onClick, className, children }: {
  value?: string
  active?: boolean
  onClick?: () => void
  className?: string
  children: React.ReactNode
}) {
  const ctx = useContext(TabsContext)
  const isActive = active ?? (value ? ctx?.value === value : false)
  const handleClick = () => {
    if (value) ctx?.setValue(value)
    onClick?.()
  }
  return (
    <button
      role="tab"
      aria-selected={isActive}
      onClick={handleClick}
      className={cn(
        'inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-all',
        isActive ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-600 hover:text-neutral-900',
        className,
      )}
    >
      {children}
    </button>
  )
}

export function TabsContent({ value, children }: { value: string; children: React.ReactNode }) {
  const ctx = useContext(TabsContext)
  if (ctx?.value !== value) return null
  return <div role="tabpanel">{children}</div>
}
