import { useOutletContext } from 'react-router-dom'
import { useState } from 'react'
import { generateAlerts, detectTimingViolations, detectDelayClusters, getDelayReasonDistribution } from '@/alert'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/Tabs'
import DelayReasonChart from '@/components/DelayReasonChart'
import { formatNumber, cn } from '@/lib/utils'
import { AlertTriangle, AlertCircle, Clock, BellRing, AlertOctagon } from 'lucide-react'
import type { AlertLevel } from '@/alert'

export default function AlertsPage() {
  const { range } = useOutletContext<{ range: { start: string; end: string } }>()
  const [tab, setTab] = useState<'summary' | 'timing' | 'cluster' | 'reason'>('summary')
  const alerts = generateAlerts(range)
  const violations = detectTimingViolations(range, 4)
  const clusters = detectDelayClusters(range, 3)
  const reasons = getDelayReasonDistribution(range)

  const levelColor: Record<AlertLevel, string> = {
    critical: 'border-danger-200 bg-danger-50 text-danger-700',
    warning: 'border-warning-200 bg-warning-50 text-warning-700',
    info: 'border-primary-200 bg-primary-50 text-primary-700',
  }
  const levelIcon: Record<AlertLevel, React.ReactNode> = {
    critical: <AlertOctagon className="h-5 w-5" />,
    warning: <AlertTriangle className="h-5 w-5" />,
    info: <BellRing className="h-5 w-5" />,
  }
  const levelLabel: Record<AlertLevel, string> = {
    critical: '严重',
    warning: '警告',
    info: '提示',
  }

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-xl font-bold text-neutral-900">预警中心</h1>
          <p className="mt-1 text-sm text-neutral-500">时效超标、异常集中爆发检测</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 rounded-lg bg-danger-50 px-3 py-1.5">
            <AlertOctagon className="h-4 w-4 text-danger-600" />
            <span className="text-sm font-medium text-danger-700">
              {alerts.filter(a => a.level === 'critical').length} 严重
            </span>
          </div>
          <div className="flex items-center gap-2 rounded-lg bg-warning-50 px-3 py-1.5">
            <AlertTriangle className="h-4 w-4 text-warning-600" />
            <span className="text-sm font-medium text-warning-700">
              {alerts.filter(a => a.level === 'warning').length} 警告
            </span>
          </div>
          <div className="flex items-center gap-2 rounded-lg bg-primary-50 px-3 py-1.5">
            <BellRing className="h-4 w-4 text-primary-600" />
            <span className="text-sm font-medium text-primary-700">
              {alerts.filter(a => a.level === 'info').length} 提示
            </span>
          </div>
        </div>
      </div>

      <TabsList>
        <TabsTrigger value="summary" active={tab === 'summary'} onClick={() => setTab('summary')}>
          <AlertCircle className="h-4 w-4 mr-1.5" /> 预警总览
        </TabsTrigger>
        <TabsTrigger value="timing" active={tab === 'timing'} onClick={() => setTab('timing')}>
          <Clock className="h-4 w-4 mr-1.5" /> 时效超标
        </TabsTrigger>
        <TabsTrigger value="cluster" active={tab === 'cluster'} onClick={() => setTab('cluster')}>
          <AlertTriangle className="h-4 w-4 mr-1.5" /> 延迟集群
        </TabsTrigger>
        <TabsTrigger value="reason" active={tab === 'reason'} onClick={() => setTab('reason')}>
          延迟原因分析
        </TabsTrigger>
      </TabsList>

      {tab === 'summary' && (
        <div className="space-y-4">
          {alerts.length === 0 ? (
            <div className="card">
              <div className="card-body py-16 text-center text-neutral-400">
                <BellRing className="mx-auto h-12 w-12 opacity-30" />
                <div className="mt-3 text-sm">暂无预警，系统运行正常</div>
              </div>
            </div>
          ) : (
            alerts.map(a => (
              <div key={a.id} className={cn('card border-l-4', {
                'border-l-danger-500': a.level === 'critical',
                'border-l-warning-500': a.level === 'warning',
                'border-l-primary-500': a.level === 'info',
              })}>
                <div className="card-body">
                  <div className="flex items-start gap-4">
                    <div className={cn('flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg', levelColor[a.level])}>
                      {levelIcon[a.level]}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-semibold text-neutral-900">{a.title}</h3>
                        <span className={cn('badge', levelColor[a.level])}>{levelLabel[a.level]}</span>
                      </div>
                      <p className="mt-1 text-sm text-neutral-600">{a.description}</p>
                      {a.metric !== undefined && (
                        <div className="mt-2 text-xs text-neutral-500">
                          当前值：{formatNumber(a.metric, 0)}，阈值：{a.threshold}
                        </div>
                      )}
                    </div>
                    <div className="text-xs text-neutral-400">
                      {new Date(a.timestamp).toLocaleString('zh-CN')}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'timing' && (
        <div className="card">
          <div className="card-header">
            <div className="card-title">时效超标运单（超过阈值 4 小时）</div>
            <div className="text-sm text-neutral-500">共 {violations.length} 单</div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-neutral-200 text-sm">
              <thead className="bg-neutral-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500">运单号</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500">线路</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-neutral-500">计划时效</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-neutral-500">实际时效</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-neutral-500">超时时长</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500">主要瓶颈节点</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 bg-white">
                {violations.slice(0, 50).map(v => (
                  <tr key={v.waybillId} className="hover:bg-neutral-50">
                    <td className="px-6 py-3 font-medium text-neutral-900">{v.waybillId}</td>
                    <td className="px-6 py-3 text-neutral-600">{v.routeName}</td>
                    <td className="px-6 py-3 text-right text-neutral-600">{v.plannedHours.toFixed(1)} 小时</td>
                    <td className="px-6 py-3 text-right text-neutral-600">{v.actualHours.toFixed(1)} 小时</td>
                    <td className="px-6 py-3 text-right">
                      <span className="badge-danger">{(v.overMinutes / 60).toFixed(1)} 小时</span>
                    </td>
                    <td className="px-6 py-3 text-neutral-600">{v.nodeName ?? '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'cluster' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {clusters.map(c => (
            <div key={c.nodeId} className="card">
              <div className="card-body">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-base font-semibold text-neutral-900">{c.nodeName}</div>
                    <div className="text-xs text-neutral-500">{c.city} · {c.window}</div>
                  </div>
                  <div className={cn('badge', c.avgMinutes >= 120 ? 'badge-danger' : c.avgMinutes >= 60 ? 'badge-warning' : 'badge-success')}>
                    平均 {c.avgMinutes.toFixed(0)} 分钟
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-lg bg-neutral-50 p-3">
                    <div className="text-xs text-neutral-500">延迟次数</div>
                    <div className="mt-1 text-xl font-bold text-danger-600">{c.count}</div>
                  </div>
                  <div className="rounded-lg bg-neutral-50 p-3">
                    <div className="text-xs text-neutral-500">总延迟时长</div>
                    <div className="mt-1 text-xl font-bold text-warning-600">
                      {(c.totalMinutes / 60).toFixed(1)}h
                    </div>
                  </div>
                </div>
                {c.reasonSummary.length > 0 && (
                  <div className="mt-4">
                    <div className="text-xs font-medium text-neutral-600">主要原因 TOP 3</div>
                    <div className="mt-2 space-y-1.5">
                      {c.reasonSummary.map(r => (
                        <div key={r.code} className="flex items-center justify-between text-xs">
                          <span className="text-neutral-600">{r.description}</span>
                          <span className="font-medium text-neutral-800">{r.count} 次</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
          {clusters.length === 0 && (
            <div className="card col-span-full">
              <div className="card-body py-12 text-center text-neutral-400">
                未检测到延迟集群，系统正常
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'reason' && (
        <div className="card">
          <div className="card-header">
            <div className="card-title">延迟原因分布</div>
          </div>
          <div className="card-body">
            <DelayReasonChart data={reasons} height={460} />
          </div>
        </div>
      )}
    </div>
  )
}
