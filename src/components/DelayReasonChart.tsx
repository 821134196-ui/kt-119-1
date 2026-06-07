import { useMemo } from 'react'
import ReactECharts from 'echarts-for-react'

interface Props {
  data: { code: string; description: string; category: string; severity: string; count: number; totalMinutes?: number; avgMinutes?: number }[]
  height?: number | string
}

export default function DelayReasonChart({ data, height = 320 }: Props) {
  const option = useMemo(() => {
    const sorted = [...data].sort((a, b) => b.count - a.count).slice(0, 10)
    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (p: any) => {
          const item = p[0]
          const d = sorted[item.dataIndex]
          return `${d.description}<br/>分类: ${d.category}<br/>发生次数: ${d.count}${d.avgMinutes ? `<br/>平均延迟: ${d.avgMinutes.toFixed(0)}分钟` : ''}`
        },
      },
      grid: { top: 20, left: 130, right: 40, bottom: 30 },
      xAxis: { type: 'value', axisLabel: { fontSize: 11, color: '#737373' }, splitLine: { lineStyle: { color: '#f5f5f5' } } },
      yAxis: {
        type: 'category',
        data: sorted.map(d => d.description).reverse(),
        axisLabel: { fontSize: 11, color: '#525252' },
        axisLine: { lineStyle: { color: '#e5e5e5' } },
      },
      series: [
        {
          type: 'bar',
          data: sorted.map(d => {
            const color = d.severity === 'high' ? '#ef4444' : d.severity === 'medium' ? '#f59e0b' : '#22c55e'
            return { value: d.count, itemStyle: { color, borderRadius: [0, 4, 4, 0] } }
          }).reverse(),
          barWidth: 14,
          label: { show: true, position: 'right', fontSize: 11, color: '#525252' },
        },
      ],
    }
  }, [data])

  return <ReactECharts option={option} style={{ height, width: '100%' }} notMerge />
}
