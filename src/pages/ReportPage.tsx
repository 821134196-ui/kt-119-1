import { useOutletContext } from 'react-router-dom'
import { useState } from 'react'
import { buildWeeklyReport, downloadReport, reportToMarkdown, type WeeklyReport } from '@/export'
import { formatPercent, formatNumber, formatHours, cn } from '@/lib/utils'
import { FileDown, FileText, TrendingUp, AlertTriangle, Truck, Calendar } from 'lucide-react'

export default function ReportPage() {
  const { range } = useOutletContext<{ range: { start: string; end: string } }>()
  const [report, setReport] = useState<WeeklyReport>(() => buildWeeklyReport(range))
  const [view, setView] = useState<'preview' | 'markdown'>('preview')

  const regenerate = () => setReport(buildWeeklyReport(range))

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-xl font-bold text-neutral-900">运营周报</h1>
          <p className="mt-1 text-sm text-neutral-500">
            统计周期：{report.range.start} 至 {report.range.end}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn-secondary" onClick={regenerate}>
            <FileText className="mr-1.5 h-4 w-4" />
            重新生成
          </button>
          <button
            className="btn-primary"
            onClick={() => downloadReport(report, `物流运营周报_${report.range.start}_${report.range.end}.md`)}
          >
            <FileDown className="mr-1.5 h-4 w-4" />
            导出 Markdown
          </button>
        </div>
      </div>

      <div className="flex gap-2">
        <button
          className={cn('btn', view === 'preview' ? 'bg-primary-600 text-white' : 'bg-neutral-100 text-neutral-700')}
          onClick={() => setView('preview')}
        >
          预览视图
        </button>
        <button
          className={cn('btn', view === 'markdown' ? 'bg-primary-600 text-white' : 'bg-neutral-100 text-neutral-700')}
          onClick={() => setView('markdown')}
        >
          Markdown 源码
        </button>
      </div>

      {view === 'markdown' ? (
        <div className="card">
          <div className="card-body">
            <pre className="max-h-[800px] overflow-auto rounded-lg bg-neutral-900 p-6 text-xs leading-relaxed text-neutral-100">
              {reportToMarkdown(report)}
            </pre>
          </div>
        </div>
      ) : (
        <div className="mx-auto max-w-4xl space-y-6 bg-white rounded-xl border border-neutral-200 p-8 shadow-sm">
          <header className="border-b border-neutral-200 pb-6">
            <h1 className="text-2xl font-bold text-neutral-900">物流运营周报</h1>
            <div className="mt-2 flex items-center gap-4 text-sm text-neutral-500">
              <span className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                {report.range.start} 至 {report.range.end}
              </span>
              <span>生成时间：{new Date(report.generatedAt).toLocaleString('zh-CN')}</span>
            </div>
          </header>

          <section>
            <h2 className="text-lg font-semibold text-neutral-900">一、整体运营指标</h2>
            <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
              <div className="rounded-lg bg-primary-50 p-4">
                <div className="text-xs text-neutral-600">总运单量</div>
                <div className="mt-1 text-xl font-bold text-primary-700">{report.overall.totalWaybills}</div>
              </div>
              <div className="rounded-lg bg-success-50 p-4">
                <div className="text-xs text-neutral-600">准时率</div>
                <div className="mt-1 text-xl font-bold text-success-700">{formatPercent(report.overall.onTimeRate)}</div>
              </div>
              <div className="rounded-lg bg-neutral-50 p-4">
                <div className="text-xs text-neutral-600">平均时效</div>
                <div className="mt-1 text-xl font-bold text-neutral-800">{formatHours(report.overall.avgTransitHours)}</div>
              </div>
              <div className="rounded-lg bg-warning-50 p-4">
                <div className="text-xs text-neutral-600">成本/公里</div>
                <div className="mt-1 text-xl font-bold text-warning-700">¥{formatNumber(report.overall.avgCostPerKm)}</div>
              </div>
              <div className="rounded-lg bg-danger-50 p-4">
                <div className="text-xs text-neutral-600">总延迟时长</div>
                <div className="mt-1 text-xl font-bold text-danger-700">{report.overall.totalDelayHours.toFixed(1)}h</div>
              </div>
              <div className="rounded-lg bg-neutral-50 p-4">
                <div className="text-xs text-neutral-600">异常运单</div>
                <div className="mt-1 text-xl font-bold text-neutral-800">{report.overall.exceptionCount}</div>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-neutral-900">二、线路表现</h2>
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-lg border border-success-200 bg-success-50/50 p-4">
                <div className="flex items-center gap-2 text-sm font-medium text-success-700">
                  <TrendingUp className="h-4 w-4" /> 准时率最佳 TOP 5
                </div>
                <table className="mt-3 w-full text-sm">
                  <thead className="text-xs text-neutral-500">
                    <tr>
                      <th className="py-1 text-left font-normal">线路</th>
                      <th className="py-1 text-right font-normal">准时率</th>
                      <th className="py-1 text-right font-normal">运单</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.topRoutes.best.map(r => (
                      <tr key={r.name}>
                        <td className="py-1 text-neutral-700">{r.name}</td>
                        <td className="py-1 text-right text-success-700 font-medium">{formatPercent(r.rate)}</td>
                        <td className="py-1 text-right text-neutral-500">{r.count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="rounded-lg border border-danger-200 bg-danger-50/50 p-4">
                <div className="flex items-center gap-2 text-sm font-medium text-danger-700">
                  <AlertTriangle className="h-4 w-4" /> 准时率最差 TOP 5
                </div>
                <table className="mt-3 w-full text-sm">
                  <thead className="text-xs text-neutral-500">
                    <tr>
                      <th className="py-1 text-left font-normal">线路</th>
                      <th className="py-1 text-right font-normal">准时率</th>
                      <th className="py-1 text-right font-normal">运单</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.topRoutes.worst.map(r => (
                      <tr key={r.name}>
                        <td className="py-1 text-neutral-700">{r.name}</td>
                        <td className="py-1 text-right text-danger-700 font-medium">{formatPercent(r.rate)}</td>
                        <td className="py-1 text-right text-neutral-500">{r.count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-neutral-900">三、节点瓶颈 TOP 5</h2>
            <table className="mt-4 w-full text-sm">
              <thead className="bg-neutral-50 text-xs text-neutral-500">
                <tr>
                  <th className="px-3 py-2 text-left font-normal">节点</th>
                  <th className="px-3 py-2 text-left font-normal">城市</th>
                  <th className="px-3 py-2 text-right font-normal">延迟率</th>
                  <th className="px-3 py-2 text-right font-normal">平均延迟(分钟)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {report.bottlenecks.map(b => (
                  <tr key={b.node}>
                    <td className="px-3 py-2 font-medium text-neutral-800">{b.node}</td>
                    <td className="px-3 py-2 text-neutral-600">{b.city}</td>
                    <td className="px-3 py-2 text-right">
                      <span className={b.delayRate >= 0.3 ? 'text-danger-600' : b.delayRate >= 0.15 ? 'text-warning-600' : 'text-success-600'}>
                        {formatPercent(b.delayRate)}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-right text-neutral-700">{b.avgDelay.toFixed(0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-neutral-900">四、延迟原因</h2>
            <table className="mt-4 w-full text-sm">
              <thead className="bg-neutral-50 text-xs text-neutral-500">
                <tr>
                  <th className="px-3 py-2 text-left font-normal">原因</th>
                  <th className="px-3 py-2 text-left font-normal">分类</th>
                  <th className="px-3 py-2 text-right font-normal">次数</th>
                  <th className="px-3 py-2 text-right font-normal">平均延迟(分钟)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {report.reasons.map(r => (
                  <tr key={r.description}>
                    <td className="px-3 py-2 text-neutral-800">{r.description}</td>
                    <td className="px-3 py-2">
                      <span className="badge-neutral">{r.category}</span>
                    </td>
                    <td className="px-3 py-2 text-right text-neutral-700">{r.count}</td>
                    <td className="px-3 py-2 text-right text-neutral-700">{r.avgMinutes.toFixed(0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-neutral-900">五、承运商对比</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-neutral-50 text-xs text-neutral-500">
                  <tr>
                    <th className="px-3 py-2 text-left font-normal">承运商</th>
                    <th className="px-3 py-2 text-right font-normal">运单量</th>
                    <th className="px-3 py-2 text-right font-normal">准时率</th>
                    <th className="px-3 py-2 text-right font-normal">成本/公里</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {report.carriers.map(c => (
                    <tr key={c.name}>
                      <td className="px-3 py-2 font-medium text-neutral-800">
                        <span className="flex items-center gap-1.5">
                          <Truck className="h-3.5 w-3.5 text-primary-600" />
                          {c.name}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-right text-neutral-700">{c.count}</td>
                      <td className="px-3 py-2 text-right">
                        <span className={c.onTimeRate >= 0.9 ? 'text-success-600' : c.onTimeRate >= 0.75 ? 'text-warning-600' : 'text-danger-600'}>
                          {formatPercent(c.onTimeRate)}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-right text-neutral-700">¥{formatNumber(c.costPerKm)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-neutral-900">六、预警事项</h2>
            <div className="mt-4 space-y-2">
              {report.alerts.map((a, i) => (
                <div
                  key={i}
                  className={cn(
                    'flex items-start gap-2 rounded-lg border p-3',
                    a.level === 'critical'
                      ? 'border-danger-200 bg-danger-50'
                      : a.level === 'warning'
                      ? 'border-warning-200 bg-warning-50'
                      : 'border-primary-200 bg-primary-50',
                  )}
                >
                  <AlertTriangle
                    className={cn(
                      'mt-0.5 h-4 w-4 flex-shrink-0',
                      a.level === 'critical' ? 'text-danger-600' : a.level === 'warning' ? 'text-warning-600' : 'text-primary-600',
                    )}
                  />
                  <div>
                    <div className="text-sm font-medium text-neutral-900">{a.title}</div>
                    <div className="text-xs text-neutral-600">{a.description}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
