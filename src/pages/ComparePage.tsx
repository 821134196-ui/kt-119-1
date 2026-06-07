import { useMemo } from 'react'
import { useOutletContext } from 'react-router-dom'
import { useState } from 'react'
import { compareCarriers, compareTimeSlots, compareRegions } from '@/comparison'
import CarrierCompareChart from '@/components/CarrierCompareChart'
import { TabsList, TabsTrigger } from '@/components/ui/Tabs'
import ReactECharts from 'echarts-for-react'
import { formatPercent, formatNumber, cn } from '@/lib/utils'
import { Truck, Clock, MapPin } from 'lucide-react'

export default function ComparePage() {
  const { range } = useOutletContext<{ range: { start: string; end: string } }>()
  const [tab, setTab] = useState<'carrier' | 'slot' | 'region'>('carrier')
  const carriers = compareCarriers(range)
  const slots = compareTimeSlots(range)
  const regions = compareRegions(range)

  const regionOption = useMemo(() => ({
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    legend: { data: ['准时率', '运单量'], top: 0, right: 10, textStyle: { fontSize: 12 } },
    grid: { top: 40, left: 50, right: 60, bottom: 40 },
    xAxis: {
      type: 'category', data: regions.map(r => r.region),
      axisLabel: { fontSize: 11, color: '#525252' },
    },
    yAxis: [
      { type: 'value', name: '准时率', max: 1, axisLabel: { fontSize: 11, formatter: (v: number) => `${(v * 100).toFixed(0)}%` } },
      { type: 'value', name: '运单量', axisLabel: { fontSize: 11 } },
    ],
    series: [
      {
        name: '准时率', type: 'bar', data: regions.map(r => r.onTimeRate),
        itemStyle: { color: '#3b82f6', borderRadius: [4, 4, 0, 0] }, barWidth: 20,
        label: { show: true, position: 'top', fontSize: 11, formatter: (p: any) => `${(p.value * 100).toFixed(1)}%` },
      },
      {
        name: '运单量', type: 'line', yAxisIndex: 1, data: regions.map(r => r.totalWaybills),
        smooth: true, lineStyle: { color: '#f59e0b', width: 2 }, itemStyle: { color: '#f59e0b' },
      },
    ],
  }), [regions])

  const slotOption = useMemo(() => ({
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    legend: { data: ['准时率', '平均延迟(分钟)'], top: 0, right: 10, textStyle: { fontSize: 12 } },
    grid: { top: 40, left: 50, right: 70, bottom: 40 },
    xAxis: { type: 'category', data: slots.map(s => s.label.split(' ')[0]), axisLabel: { fontSize: 11, color: '#525252' } },
    yAxis: [
      { type: 'value', name: '准时率', max: 1, axisLabel: { fontSize: 11, formatter: (v: number) => `${(v * 100).toFixed(0)}%` } },
      { type: 'value', name: '平均延迟', axisLabel: { fontSize: 11, formatter: '{value}分' } },
    ],
    series: [
      {
        name: '准时率', type: 'bar', data: slots.map(s => s.onTimeRate),
        itemStyle: { color: '#22c55e', borderRadius: [4, 4, 0, 0] }, barWidth: 28,
        label: { show: true, position: 'top', fontSize: 11, formatter: (p: any) => `${(p.value * 100).toFixed(1)}%` },
      },
      {
        name: '平均延迟(分钟)', type: 'line', yAxisIndex: 1, data: slots.map(s => s.avgDelayMinutes.toFixed(0)),
        smooth: true, lineStyle: { color: '#ef4444', width: 2 }, itemStyle: { color: '#ef4444' }, symbolSize: 7,
      },
    ],
  }), [slots])

  const typeLabel: Record<string, string> = { truck: '公路', rail: '铁路', air: '航空', sea: '海运' }

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-xl font-bold text-neutral-900">多维对比分析</h1>
          <p className="mt-1 text-sm text-neutral-500">承运商、时段、区域多维度对比</p>
        </div>
        <TabsList>
          <TabsTrigger active={tab === 'carrier'} onClick={() => setTab('carrier')}>
            <Truck className="h-4 w-4 mr-1.5" /> 承运商
          </TabsTrigger>
          <TabsTrigger active={tab === 'slot'} onClick={() => setTab('slot')}>
            <Clock className="h-4 w-4 mr-1.5" /> 时段
          </TabsTrigger>
          <TabsTrigger active={tab === 'region'} onClick={() => setTab('region')}>
            <MapPin className="h-4 w-4 mr-1.5" /> 区域
          </TabsTrigger>
        </TabsList>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">
            {tab === 'carrier' ? '承运商对比' : tab === 'slot' ? '时段对比' : '区域对比'}
          </div>
        </div>
        <div className="card-body">
          {tab === 'carrier' ? (
            <CarrierCompareChart data={carriers} height={420} />
          ) : tab === 'slot' ? (
            <ReactECharts option={slotOption} style={{ height: 420, width: '100%' }} notMerge />
          ) : (
            <ReactECharts option={regionOption} style={{ height: 420, width: '100%' }} notMerge />
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">详细数据</div>
        </div>
        <div className="overflow-x-auto">
          {tab === 'carrier' ? (
            <table className="min-w-full divide-y divide-neutral-200 text-sm">
              <thead className="bg-neutral-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500">承运商</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500">运输方式</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-neutral-500">运单量</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-neutral-500">准时率</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-neutral-500">平均延迟</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-neutral-500">平均时效</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-neutral-500">成本/公里</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 bg-white">
                {carriers.map(c => (
                  <tr key={c.carrierId} className="hover:bg-neutral-50">
                    <td className="px-6 py-3.5 font-medium text-neutral-900">{c.carrierName}</td>
                    <td className="px-6 py-3.5">
                      <span className="badge badge-neutral">{typeLabel[c.type]}</span>
                    </td>
                    <td className="px-6 py-3.5 text-right text-neutral-600">{c.totalWaybills}</td>
                    <td className="px-6 py-3.5 text-right">
                      <span className={c.onTimeRate >= 0.9 ? 'badge badge-success' : c.onTimeRate >= 0.75 ? 'badge badge-warning' : 'badge badge-danger'}>
                        {formatPercent(c.onTimeRate)}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-right text-neutral-600">{c.avgDelayMinutes.toFixed(0)} 分钟</td>
                    <td className="px-6 py-3.5 text-right text-neutral-600">{c.avgTransitHours.toFixed(1)} 小时</td>
                    <td className="px-6 py-3.5 text-right text-neutral-600">¥{formatNumber(c.avgCostPerKm)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : tab === 'slot' ? (
            <table className="min-w-full divide-y divide-neutral-200 text-sm">
              <thead className="bg-neutral-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500">时段</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-neutral-500">运单量</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-neutral-500">准时率</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-neutral-500">平均延迟</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 bg-white">
                {slots.map(s => (
                  <tr key={s.slot} className="hover:bg-neutral-50">
                    <td className="px-6 py-3.5 font-medium text-neutral-900">{s.label}</td>
                    <td className="px-6 py-3.5 text-right text-neutral-600">{s.totalWaybills}</td>
                    <td className="px-6 py-3.5 text-right">
                      <span className={s.onTimeRate >= 0.9 ? 'badge badge-success' : s.onTimeRate >= 0.75 ? 'badge badge-warning' : 'badge badge-danger'}>
                        {formatPercent(s.onTimeRate)}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-right text-neutral-600">{s.avgDelayMinutes.toFixed(0)} 分钟</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="min-w-full divide-y divide-neutral-200 text-sm">
              <thead className="bg-neutral-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500">区域</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-neutral-500">运单量</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-neutral-500">准时率</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-neutral-500">平均延迟</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-neutral-500">平均里程</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-neutral-500">成本/公里</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 bg-white">
                {regions.map(r => (
                  <tr key={r.region} className="hover:bg-neutral-50">
                    <td className="px-6 py-3.5 font-medium text-neutral-900">{r.region}</td>
                    <td className="px-6 py-3.5 text-right text-neutral-600">{r.totalWaybills}</td>
                    <td className="px-6 py-3.5 text-right">
                      <span className={r.onTimeRate >= 0.9 ? 'badge badge-success' : r.onTimeRate >= 0.75 ? 'badge badge-warning' : 'badge badge-danger'}>
                        {formatPercent(r.onTimeRate)}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-right text-neutral-600">{r.avgDelayMinutes.toFixed(0)} 分钟</td>
                    <td className="px-6 py-3.5 text-right text-neutral-600">{r.totalKm.toLocaleString()} km</td>
                    <td className="px-6 py-3.5 text-right text-neutral-600">¥{formatNumber(r.avgCostPerKm)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}
