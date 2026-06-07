import { useMemo } from 'react'
import ReactECharts from 'echarts-for-react'

interface TrendChartProps {
  data: { date: string; hours: number; onTimeRate: number }[]
  height?: number | string
}

export default function TrendChart({ data, height = 300 }: TrendChartProps) {
  const option = useMemo(() => ({
    tooltip: { trigger: 'axis', axisPointer: { type: 'cross' } },
    legend: { data: ['平均时效(小时)', '准时率'], top: 0, right: 10, textStyle: { fontSize: 12 } },
    grid: { top: 40, left: 50, right: 60, bottom: 40 },
    xAxis: {
      type: 'category',
      data: data.map(d => d.date.slice(5)),
      axisLabel: { fontSize: 11, color: '#737373' },
      axisLine: { lineStyle: { color: '#e5e5e5' } },
    },
    yAxis: [
      {
        type: 'value',
        name: '时效(h)',
        nameTextStyle: { fontSize: 11, color: '#737373' },
        axisLabel: { fontSize: 11, color: '#737373' },
        splitLine: { lineStyle: { color: '#f5f5f5' } },
      },
      {
        type: 'value',
        name: '准时率',
        nameTextStyle: { fontSize: 11, color: '#737373' },
        min: 0,
        max: 1,
        axisLabel: { fontSize: 11, color: '#737373', formatter: (v: number) => `${(v * 100).toFixed(0)}%` },
        splitLine: { show: false },
      },
    ],
    series: [
      {
        name: '平均时效(小时)',
        type: 'bar',
        data: data.map(d => d.hours.toFixed(1)),
        itemStyle: { color: '#93c5fd', borderRadius: [4, 4, 0, 0] },
        barWidth: 18,
      },
      {
        name: '准时率',
        type: 'line',
        yAxisIndex: 1,
        data: data.map(d => d.onTimeRate),
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        lineStyle: { color: '#2563eb', width: 2 },
        itemStyle: { color: '#2563eb' },
      },
    ],
  }), [data])

  return <ReactECharts option={option} style={{ height, width: '100%' }} notMerge />
}
