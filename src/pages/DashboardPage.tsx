import { useOutletContext } from 'react-router-dom'
import {
  Package,
  Clock,
  DollarSign,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
} from 'lucide-react'
import StatCard from '@/components/StatCard'
import TrendChart from '@/components/TrendChart'
import DelayReasonChart from '@/components/DelayReasonChart'
import RouteOnTimeChart from '@/components/RouteOnTimeChart'
import {
  calcOverallMetrics,
  calcRouteOnTimeStats,
  calcDelayReasonStats,
  calcAvgTransitHoursTrend,
} from '@/analysis'
import { generateAlerts } from '@/alert'
import { cn } from '@/lib/utils'

export default function DashboardPage() {
  const { range } = useOutletContext<{ range: { start: string; end: string } }>()
  const metrics = calcOverallMetrics(range)
  const routeStats = calcRouteOnTimeStats(range)
  const reasonStats = calcDelayReasonStats(range)
  const trend = calcAvgTransitHoursTrend(range)
  const alerts = generateAlerts(range).slice(0, 5)

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-xl font-bold text-neutral-900">运营总览</h1>
          <p className="mt-1 text-sm text-neutral-500">
            统计周期：{range.start} 至 {range.end}
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm text-neutral-600">
          <TrendingUp className="h-4 w-4 text-success-600" />
          <span>整体表现良好</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
        <StatCard
          title="总运单量"
          value={metrics.totalWaybills}
          format="number"
          unit="单"
          icon={<Package className="h-5 w-5" />}
          color="primary"
        />
        <StatCard
          title="准时率"
          value={metrics.onTimeRate}
          format="percent"
          icon={<CheckCircle2 className="h-5 w-5" />}
          color="success"
        />
        <StatCard
          title="平均时效"
          value={metrics.avgTransitHours}
          format="hours"
          icon={<Clock className="h-5 w-5" />}
          color="primary"
        />
        <StatCard
          title="平均成本/公里"
          value={metrics.avgCostPerKm}
          format="currency"
          icon={<DollarSign className="h-5 w-5" />}
          color="warning"
        />
        <StatCard
          title="异常运单"
          value={metrics.exceptionCount}
          format="number"
          unit="单"
          icon={<AlertTriangle className="h-5 w-5" />}
          color="danger"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="card lg:col-span-2">
          <div className="card-header">
            <div className="card-title">时效趋势分析</div>
            <div className="text-xs text-neutral-500">平均时效 & 准时率</div>
          </div>
          <div className="card-body">
            <TrendChart data={trend} />
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">预警概览</div>
          </div>
          <div className="card-body space-y-3">
            {alerts.length === 0 ? (
              <div className="py-10 text-center text-sm text-neutral-400">暂无预警</div>
            ) : (
              alerts.map(a => (
                <div
                  key={a.id}
                  className={cn(
                    'rounded-lg border p-3',
                    a.level === 'critical'
                      ? 'border-danger-200 bg-danger-50'
                      : a.level === 'warning'
                      ? 'border-warning-200 bg-warning-50'
                      : 'border-primary-200 bg-primary-50',
                  )}
                >
                  <div className="flex items-start gap-2">
                    <AlertTriangle
                      className={cn(
                        'mt-0.5 h-4 w-4 flex-shrink-0',
                        a.level === 'critical'
                          ? 'text-danger-600'
                          : a.level === 'warning'
                          ? 'text-warning-600'
                          : 'text-primary-600',
                      )}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-neutral-900">{a.title}</div>
                      <div className="mt-0.5 text-xs text-neutral-600 line-clamp-2">{a.description}</div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card">
          <div className="card-header">
            <div className="card-title">线路准时率排行</div>
          </div>
          <div className="card-body">
            <RouteOnTimeChart data={routeStats} />
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">延迟原因分布</div>
          </div>
          <div className="card-body">
            <DelayReasonChart data={reasonStats} />
          </div>
        </div>
      </div>
    </div>
  )
}
