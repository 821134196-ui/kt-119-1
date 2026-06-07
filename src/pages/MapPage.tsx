import { useOutletContext } from 'react-router-dom'
import { useState } from 'react'
import { buildRouteLines, buildNodeHeatmap, buildODMatrix, LogisticsMapChart, ODMatrixChart } from '@/map'
import { TabsList, TabsTrigger } from '@/components/ui/Tabs'
import { Map, Grid3X3 } from 'lucide-react'
import { formatPercent } from '@/lib/utils'

export default function MapPage() {
  const { range } = useOutletContext<{ range: { start: string; end: string } }>()
  const [tab, setTab] = useState<'map' | 'od'>('map')
  const lines = buildRouteLines(range)
  const heat = buildNodeHeatmap(range)
  const od = buildODMatrix(range)

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-xl font-bold text-neutral-900">地图与 OD 矩阵</h1>
          <p className="mt-1 text-sm text-neutral-500">全国线路轨迹、延迟热力分布、OD 流向分析</p>
        </div>
        <div className="flex gap-6">
          <TabsList>
            <TabsTrigger active={tab === 'map'} onClick={() => setTab('map')}>
              <Map className="h-4 w-4 mr-1.5" /> 地图视图
            </TabsTrigger>
            <TabsTrigger active={tab === 'od'} onClick={() => setTab('od')}>
              <Grid3X3 className="h-4 w-4 mr-1.5" /> OD 矩阵
            </TabsTrigger>
          </TabsList>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <div className="stat-card">
          <div className="text-sm text-neutral-500">活跃线路</div>
          <div className="mt-1 text-2xl font-bold text-neutral-900">{lines.length}</div>
        </div>
        <div className="stat-card">
          <div className="text-sm text-neutral-500">节点数</div>
          <div className="mt-1 text-2xl font-bold text-neutral-900">{heat.length}</div>
        </div>
        <div className="stat-card">
          <div className="text-sm text-neutral-500">OD 对数</div>
          <div className="mt-1 text-2xl font-bold text-neutral-900">{od.length}</div>
        </div>
        <div className="stat-card">
          <div className="text-sm text-neutral-500">总运单量</div>
          <div className="mt-1 text-2xl font-bold text-neutral-900">
            {od.reduce((s, d) => s + d.volume, 0)}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">{tab === 'map' ? '全国物流网络地图' : 'OD 矩阵热力图'}</div>
          <div className="flex items-center gap-4 text-xs text-neutral-500">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-success-500"></span> 准时率 ≥90%
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-warning-500"></span> 75~90%
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-danger-500"></span> 准时率 { '<' }75%
            </div>
          </div>
        </div>
        <div className="card-body">
          {tab === 'map' ? (
            <LogisticsMapChart lines={lines} heatPoints={heat} height={620} />
          ) : (
            <ODMatrixChart data={od} height={620} />
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">OD 流向详情</div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-neutral-200 text-sm">
            <thead className="bg-neutral-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500">起点</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500">终点</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-neutral-500">运单量</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-neutral-500">平均延迟</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-neutral-500">准时率</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 bg-white">
              {od.map(o => (
                <tr key={`${o.originId}-${o.destinationId}`} className="hover:bg-neutral-50">
                  <td className="px-6 py-3">
                    <div className="font-medium text-neutral-900">{o.originName}</div>
                  </td>
                  <td className="px-6 py-3">
                    <div className="text-neutral-600">{o.destinationName}</div>
                  </td>
                  <td className="px-6 py-3 text-right font-medium text-neutral-700">{o.volume}</td>
                  <td className="px-6 py-3 text-right text-neutral-600">{o.avgDelayMinutes.toFixed(0)} 分钟</td>
                  <td className="px-6 py-3 text-right">
                    <span className={o.onTimeRate >= 0.9 ? 'badge badge-success' : o.onTimeRate >= 0.75 ? 'badge badge-warning' : 'badge badge-danger'}>
                      {formatPercent(o.onTimeRate)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
