import { useMemo } from 'react'
import ReactECharts from 'echarts-for-react'

interface RouteStat {
  routeName: string
  onTimeRate: number
  totalWaybills: number
  avgDelayMinutes: number
}

interface Props {
  data: RouteStat[]
  height?: number | string
}

export default function RouteOnTimeChart({ data, height = 360 }: Props) {
  const option = useMemo(() => {
    const sorted = [...data].sort((a, b) => b.onTimeRate - a.onTimeRate)
    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (p: any) => {
          const item = p[0]
          const d = sorted[item.dataIndex]
          return `${d.routeName}<br/>运单量: ${d.totalWaybills}<br/>准时率: ${(d.onTimeRate * 100).toFixed(1)}%<br/>平均延迟: ${d.avgDelayMinutes.toFixed(0)}分钟`
        },
      },
      grid: { top: 20, left: 100, right: 80, bottom: 30 },
      xAxis: {
        type: 'value',
        max: 1,
        axisLabel: { fontSize: 11, color: '#737373', formatter: (v: number) => `${(v * 100).toFixed(0)}%` },
        splitLine: { lineStyle: { color: '#f5f5f5' } },
      },
      yAxis: {
        type: 'category',
        data: sorted.map(d => d.routeName).reverse(),
        axisLabel: { fontSize: 11, color: '#525252' },
      },
      series: [
        {
          type: 'bar',
          data: sorted.map(d => ({
            value: d.onTimeRate,
            itemStyle: {
              color: d.onTimeRate >= 0.9 ? '#22c55e' : d.onTimeRate >= 0.75 ? '#f59e0b' : '#ef4444',
              borderRadius: [0, 4, 4, 0],
            },
          })).reverse(),
          barWidth: 14,
          label: {
            show: true,
            position: 'right',
            fontSize: 11,
            color: '#525252',
            formatter: (p: any) => `${(p.value * 100).toFixed(1)}%`,
          },
          markLine: {
            silent: true,
            symbol: 'none',
            lineStyle: { color: '#94a3b8', type: 'dashed' },
            data: [{ xAxis: 0.9, label: { formatter: '目标 90%', position: 'insideEndTop', fontSize: 11, color: '#64748b' } }],
          },
        },
      ],
    }
  }, [data])

  return <ReactECharts option={option} style={{ height, width: '100%' }} notMerge />
}
