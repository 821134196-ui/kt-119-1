import { useMemo } from 'react'
import ReactECharts from 'echarts-for-react'

interface CarrierStat {
  carrierName: string
  onTimeRate: number
  totalWaybills: number
  avgCostPerKm: number
  avgTransitHours: number
}

interface Props {
  data: CarrierStat[]
  height?: number | string
}

export default function CarrierCompareChart({ data, height = 380 }: Props) {
  const option = useMemo(() => ({
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: (p: any) => {
        const i = p[0].dataIndex
        const d = data[i]
        return `${d.carrierName}<br/>运单量: ${d.totalWaybills}<br/>准时率: ${(d.onTimeRate * 100).toFixed(1)}%<br/>成本/公里: ¥${d.avgCostPerKm.toFixed(2)}`
      },
    },
    legend: { data: ['准时率', '成本/公里(¥)', '运单量'], top: 0, right: 10, textStyle: { fontSize: 12 } },
    grid: { top: 40, left: 50, right: 80, bottom: 50 },
    xAxis: {
      type: 'category',
      data: data.map(d => d.carrierName),
      axisLabel: { fontSize: 11, color: '#525252', rotate: 15 },
    },
    yAxis: [
      {
        type: 'value',
        name: '准时率',
        max: 1,
        axisLabel: { fontSize: 11, formatter: (v: number) => `${(v * 100).toFixed(0)}%` },
        splitLine: { lineStyle: { color: '#f5f5f5' } },
      },
      {
        type: 'value',
        name: '成本/公里',
        axisLabel: { fontSize: 11, formatter: '¥{value}' },
        splitLine: { show: false },
      },
    ],
    series: [
      {
        name: '准时率',
        type: 'bar',
        data: data.map(d => d.onTimeRate),
        itemStyle: { color: '#3b82f6', borderRadius: [4, 4, 0, 0] },
        barWidth: 20,
        label: { show: true, position: 'top', fontSize: 11, formatter: (p: any) => `${(p.value * 100).toFixed(1)}%` },
      },
      {
        name: '成本/公里(¥)',
        type: 'line',
        yAxisIndex: 1,
        data: data.map(d => d.avgCostPerKm.toFixed(2)),
        smooth: true,
        lineStyle: { color: '#f59e0b', width: 2 },
        itemStyle: { color: '#f59e0b' },
        symbol: 'circle',
        symbolSize: 7,
      },
      {
        name: '运单量',
        type: 'line',
        yAxisIndex: 0,
        data: data.map(d => d.totalWaybills / 200),
        smooth: true,
        lineStyle: { color: '#22c55e', width: 2 },
        itemStyle: { color: '#22c55e' },
        symbol: 'diamond',
        symbolSize: 7,
      },
    ],
  }), [data])

  return <ReactECharts option={option} style={{ height, width: '100%' }} notMerge />
}
