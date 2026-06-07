import { cn, formatPercent, formatNumber, formatHours } from '@/lib/utils'
import { ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react'

interface StatCardProps {
  title: string
  value: string | number
  unit?: string
  trend?: number
  trendLabel?: string
  format?: 'number' | 'percent' | 'hours' | 'currency'
  icon?: React.ReactNode
  color?: 'primary' | 'success' | 'warning' | 'danger' | 'neutral'
  className?: string
}

export default function StatCard({
  title,
  value,
  unit,
  trend,
  trendLabel,
  format,
  icon,
  color = 'primary',
  className,
}: StatCardProps) {
  const colorMap = {
    primary: 'bg-primary-50 text-primary-600',
    success: 'bg-success-50 text-success-600',
    warning: 'bg-warning-50 text-warning-600',
    danger: 'bg-danger-50 text-danger-600',
    neutral: 'bg-neutral-100 text-neutral-600',
  }

  let displayValue = String(value)
  if (format === 'percent' && typeof value === 'number') displayValue = formatPercent(value)
  else if (format === 'number' && typeof value === 'number') displayValue = formatNumber(value, 0)
  else if (format === 'hours' && typeof value === 'number') displayValue = formatHours(value)
  else if (format === 'currency' && typeof value === 'number') displayValue = `¥${formatNumber(value)}`

  return (
    <div className={cn('stat-card', className)}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-neutral-500">{title}</p>
          <p className="mt-2 text-2xl font-bold text-neutral-900">
            {displayValue}
            {unit && <span className="ml-1 text-sm font-normal text-neutral-500">{unit}</span>}
          </p>
        </div>
        {icon && (
          <div className={cn('flex h-10 w-10 items-center justify-center rounded-lg', colorMap[color])}>
            {icon}
          </div>
        )}
      </div>
      {trend !== undefined && (
        <div className="mt-3 flex items-center gap-1 text-xs">
          {trend > 0 ? (
            <ArrowUpRight className="h-3 w-3 text-danger-600" />
          ) : trend < 0 ? (
            <ArrowDownRight className="h-3 w-3 text-success-600" />
          ) : (
            <Minus className="h-3 w-3 text-neutral-500" />
          )}
          <span className={cn(trend > 0 ? 'text-danger-600' : trend < 0 ? 'text-success-600' : 'text-neutral-500')}>
            {Math.abs(trend).toFixed(1)}%
          </span>
          {trendLabel && <span className="text-neutral-500">{trendLabel}</span>}
        </div>
      )}
    </div>
  )
}
