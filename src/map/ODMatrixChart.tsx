import ReactECharts from 'echarts-for-react'
import { useMemo } from 'react'
import type { ODEntry } from './geo'

interface Props {
  data: ODEntry[]
  height?: number | string
}

export default function ODMatrixChart({ data, height = 520 }: Props) {
  const option = useMemo(() => {
    const originSet = new Set<string>()
    const destSet = new Set<string>()
    data.forEach(d => {
      originSet.add(d.originName)
      destSet.add(d.destinationName)
    })
    const origins = Array.from(originSet)
    const destinations = Array.from(destSet)
    const maxVolume = Math.max(...data.map(d => d.volume), 1)

    const matrix: (number | string)[][] = []
    for (let i = 0; i < origins.length; i++) {
      const row: (number | string)[] = []
      for (let j = 0; j < destinations.length; j++) {
        const entry = data.find(d => d.originName === origins[i] && d.destinationName === destinations[j])
        row.push(entry ? entry.volume : '-')
      }
      matrix.push(row)
    }

    return {
      tooltip: {
        position: 'top',
        formatter: (params: any) => {
          const origin = origins[params.value[1]]
          const dest = destinations[params.value[0]]
          const entry = data.find(d => d.originName === origin && d.destinationName === dest)
          if (!entry) return ''
          return `${origin} → ${dest}<br/>运单量: ${entry.volume}<br/>准时率: ${(entry.onTimeRate * 100).toFixed(1)}%<br/>平均延迟: ${entry.avgDelayMinutes.toFixed(0)} 分钟`
        },
      },
      grid: { top: 70, left: 130, right: 40, bottom: 80 },
      xAxis: {
        type: 'category',
        data: destinations,
        splitArea: { show: true },
        axisLabel: { rotate: 35, fontSize: 11, color: '#525252' },
      },
      yAxis: {
        type: 'category',
        data: origins,
        splitArea: { show: true },
        axisLabel: { fontSize: 11, color: '#525252' },
      },
      visualMap: {
        min: 0,
        max: maxVolume,
        calculable: true,
        orient: 'horizontal',
        left: 'center',
        bottom: 10,
        inRange: { color: ['#eff6ff', '#bfdbfe', '#3b82f6', '#1d4ed8'] },
        textStyle: { fontSize: 11 },
      },
      series: [
        {
          name: '运单量',
          type: 'heatmap',
          data: data.map(d => [destinations.indexOf(d.destinationName), origins.indexOf(d.originName), d.volume]),
          label: {
            show: true,
            formatter: (p: any) => (p.value[2] === '-' ? '-' : p.value[2]),
            fontSize: 11,
            color: '#0f172a',
          },
          emphasis: { itemStyle: { shadowBlur: 10, shadowColor: 'rgba(0,0,0,0.4)' } },
        },
      ],
    }
  }, [data])

  return <ReactECharts option={option} style={{ height, width: '100%' }} notMerge />
}
