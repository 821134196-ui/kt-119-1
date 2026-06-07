import { useOutletContext } from 'react-router-dom'
import { calcRouteOnTimeStats, calcNodeBottlenecks } from '@/analysis'
import RouteOnTimeChart from '@/components/RouteOnTimeChart'
import { formatPercent, formatNumber, cn } from '@/lib/utils'
import { Gauge, AlertCircle } from 'lucide-react'

export default function RoutesPage() {
  const { range } = useOutletContext<{ range: { start: string; end: string } }>()
  const routeStats = calcRouteOnTimeStats(range)
  const bottlenecks = calcNodeBottlenecks(range)

  const avgDeviation = routeStats.length > 0
    ? routeStats.reduce((s, r) => s + (r.actualAvgHours - r.plannedHours), 0) / routeStats.length
    : 0

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-neutral-900">线路与节点分析</h1>
        <p className="mt-1 text-sm text-neutral-500">线路准时率、节点瓶颈诊断</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="card lg:col-span-2">
          <div className="card-header">
            <div className="card-title">各线路准时率</div>
          </div>
          <div className="card-body">
            <RouteOnTimeChart data={routeStats} height={420} />
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title flex items-center gap-2">
              <Gauge className="h-4 w-4 text-warning-600" />
              线路指标说明
            </div>
          </div>
          <div className="card-body space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-lg bg-success-50 p-3 text-center">
                <div className="text-xs text-neutral-600">优秀线路</div>
                <div className="mt-1 text-lg font-bold text-success-600">
                  {routeStats.filter(r => r.onTimeRate >= 0.9).length}
                </div>
                <div className="text-xs text-neutral-500">准时率 ≥ 90%</div>
              </div>
              <div className="rounded-lg bg-warning-50 p-3 text-center">
                <div className="text-xs text-neutral-600">关注线路</div>
                <div className="mt-1 text-lg font-bold text-warning-600">
                  {routeStats.filter(r => r.onTimeRate >= 0.75 && r.onTimeRate < 0.9).length}
                </div>
                <div className="text-xs text-neutral-500">75%~90%</div>
              </div>
              <div className="rounded-lg bg-danger-50 p-3 text-center">
                <div className="text-xs text-neutral-600">风险线路</div>
                <div className="mt-1 text-lg font-bold text-danger-600">
                  {routeStats.filter(r => r.onTimeRate < 0.75).length}
                </div>
                <div className="text-xs text-neutral-500">{ '<' }75%</div>
              </div>
            </div>
            <div className="rounded-lg border border-neutral-200 p-3">
              <div className="text-xs font-medium text-neutral-700">平均时效偏差</div>
              <div className="mt-1 flex items-baseline gap-1">
                <span className="text-2xl font-bold text-neutral-900">
                  {avgDeviation.toFixed(1)}
                </span>
                <span className="text-xs text-neutral-500">小时</span>
              </div>
              <div className="mt-1 text-xs text-neutral-500">实际时效较计划平均偏差</div>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">线路明细表</div>
          <div className="text-xs text-neutral-500">按准时率升序排列</div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-neutral-200 text-sm">
            <thead className="bg-neutral-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500">线路</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500">承运商</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-neutral-500">运单量</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-neutral-500">里程(km)</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-neutral-500">计划时效</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-neutral-500">实际时效</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-neutral-500">平均延迟</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-neutral-500">成本/公里</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-neutral-500">准时率</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 bg-white">
              {routeStats.map(r => (
                <tr key={r.routeId} className="hover:bg-neutral-50">
                  <td className="px-6 py-3.5 font-medium text-neutral-900">{r.routeName}</td>
                  <td className="px-6 py-3.5 text-neutral-600">{r.carrierName}</td>
                  <td className="px-6 py-3.5 text-right text-neutral-600">{r.totalWaybills}</td>
                  <td className="px-6 py-3.5 text-right text-neutral-600">{r.distanceKm}</td>
                  <td className="px-6 py-3.5 text-right text-neutral-600">{r.plannedHours}h</td>
                  <td className="px-6 py-3.5 text-right text-neutral-600">{r.actualAvgHours.toFixed(1)}h</td>
                  <td className="px-6 py-3.5 text-right text-neutral-600">{r.avgDelayMinutes.toFixed(0)}分钟</td>
                  <td className="px-6 py-3.5 text-right text-neutral-600">¥{formatNumber(r.costPerKm)}</td>
                  <td className="px-6 py-3.5">
                    <div className="flex items-center justify-end gap-2">
                      <div className="h-1.5 w-16 rounded-full bg-neutral-100 overflow-hidden">
                        <div
                          className={cn(
                            'h-full rounded-full',
                            r.onTimeRate >= 0.9 ? 'bg-success-500' : r.onTimeRate >= 0.75 ? 'bg-warning-500' : 'bg-danger-500',
                          )}
                          style={{ width: `${r.onTimeRate * 100}%` }}
                        ></div>
                      </div>
                      <span
                        className={cn(
                          'text-xs font-medium',
                          r.onTimeRate >= 0.9 ? 'text-success-700' : r.onTimeRate >= 0.75 ? 'text-warning-600' : 'text-danger-700',
                        )}
                      >
                        {formatPercent(r.onTimeRate)}
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-danger-600" />
            节点瓶颈诊断 TOP 10
          </div>
        </div>
        <div className="card-body">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
            {bottlenecks.slice(0, 10).map((b, i) => (
              <div key={b.nodeId} className="rounded-xl border border-neutral-200 p-4">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-semibold text-neutral-900">{b.nodeName}</div>
                  <div className={cn(
                    'badge',
                    b.delayRate >= 0.3 ? 'badge-danger' : b.delayRate >= 0.15 ? 'badge-warning' : 'badge-success',
                  )}>
                    {i < 3 ? `TOP ${i + 1}` : formatPercent(b.delayRate)}
                  </div>
                </div>
                <div className="mt-1 text-xs text-neutral-500">{b.city}</div>
                <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                  <div>
                    <div className="text-xs text-neutral-500">通过量</div>
                    <div className="mt-0.5 text-sm font-semibold text-neutral-800">{b.totalPassed}</div>
                  </div>
                  <div>
                    <div className="text-xs text-neutral-500">延迟次数</div>
                    <div className="mt-0.5 text-sm font-semibold text-danger-700">{b.delayedCount}</div>
                  </div>
                  <div>
                    <div className="text-xs text-neutral-500">平均延迟</div>
                    <div className="mt-0.5 text-sm font-semibold text-warning-700">{b.avgDelayMinutes.toFixed(0)}分</div>
                  </div>
                </div>
                <div className="mt-3">
                  <div className="h-1.5 w-full rounded-full bg-neutral-100 overflow-hidden">
                    <div
                      className={cn(
                        'h-full rounded-full',
                        b.delayRate >= 0.3 ? 'bg-danger-500' : b.delayRate >= 0.15 ? 'bg-warning-500' : 'bg-success-500',
                      )}
                      style={{ width: `${Math.min(100, b.delayRate * 200)}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
