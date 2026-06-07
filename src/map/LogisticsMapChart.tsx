import ReactECharts from 'echarts-for-react'
import { useMemo } from 'react'
import type { RouteLine, NodeHeatPoint } from './geo'

interface Props {
  lines: RouteLine[]
  heatPoints: NodeHeatPoint[]
  height?: number | string
}

export default function LogisticsMapChart({ lines, heatPoints, height = 560 }: Props) {
  const option = useMemo(() => {
    const cities = new Map<string, [number, number]>()
    heatPoints.forEach(p => cities.set(p.nodeName, [p.lng, p.lat]))
    lines.forEach(l => {
      l.coords.forEach(([lng, lat], idx) => {
        const name = l.routeName.split('-')[idx === 0 ? 0 : 1] || `节点${idx}`
        if (!cities.has(name)) cities.set(name, [lng, lat])
      })
    })

    const seriesData = lines.map(l => ({
      fromName: l.routeName.split('-')[0],
      toName: l.routeName.split('-')[1],
      coords: l.coords,
      lineStyle: {
        color: l.onTimeRate >= 0.9 ? '#22c55e' : l.onTimeRate >= 0.7 ? '#f59e0b' : '#ef4444',
        width: Math.max(1.5, Math.min(6, l.volume / 30)),
        opacity: 0.75,
        curveness: 0.15,
      },
      value: l.volume,
      delay: l.delayMinutes,
      onTimeRate: l.onTimeRate,
    }))

    const effectData = lines.map(l => ({
      fromName: l.routeName.split('-')[0],
      toName: l.routeName.split('-')[1],
      coord: l.coords,
    }))

    const scatterData = heatPoints.map(p => ({
      name: p.nodeName,
      value: [p.lng, p.lat, p.avgDelayMinutes],
      symbolSize: Math.max(8, Math.min(30, 8 + p.delayRate * 40)),
      itemStyle: {
        color: p.delayRate >= 0.3 ? '#ef4444' : p.delayRate >= 0.15 ? '#f59e0b' : '#22c55e',
      },
      label: { show: p.delayRate > 0.15, formatter: p.nodeName, position: 'right', fontSize: 11, color: '#333' },
    }))

    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'item',
        formatter: (params: any) => {
          if (params.seriesType === 'lines') {
            const d = params.data as any
            return `${d.fromName} → ${d.toName}<br/>运单量: ${d.value}<br/>准时率: ${(d.onTimeRate * 100).toFixed(1)}%<br/>平均延迟: ${d.delay.toFixed(0)} 分钟`
          }
          if (params.seriesType === 'effectScatter' || params.seriesType === 'scatter') {
            const [lng, lat, delay] = params.value as number[]
            const p = heatPoints.find(pp => pp.nodeName === params.name)
            return `${params.name}<br/>经纬度: ${lng.toFixed(2)}, ${lat.toFixed(2)}<br/>平均延迟: ${delay.toFixed(0)} 分钟<br/>延迟率: ${((p?.delayRate ?? 0) * 100).toFixed(1)}%<br/>通过量: ${p?.volume ?? 0}`
          }
          return ''
        },
      },
      geo: {
        map: 'china',
        roam: true,
        zoom: 1.2,
        center: [110, 34],
        label: { show: false },
        itemStyle: {
          areaColor: '#f8fafc',
          borderColor: '#cbd5e1',
          borderWidth: 0.8,
        },
        emphasis: {
          label: { show: false },
          itemStyle: { areaColor: '#e0f2fe' },
        },
      },
      series: [
        {
          name: '线路轨迹',
          type: 'lines',
          zlevel: 1,
          effect: {
            show: true,
            period: 6,
            trailLength: 0.15,
            color: '#fff',
            symbolSize: 3,
          },
          lineStyle: {
            type: 'solid',
            curveness: 0.15,
          },
          data: seriesData as any,
        },
        {
          name: '节点延迟热力',
          type: 'effectScatter',
          coordinateSystem: 'geo',
          zlevel: 2,
          rippleEffect: { brushType: 'stroke', scale: 4 },
          data: scatterData as any,
        },
      ],
    }
  }, [lines, heatPoints])

  return (
    <ReactECharts
      option={option}
      style={{ height, width: '100%' }}
      notMerge
      lazyUpdate
      onEvents={{
        rendered: (_: any, chart: any) => {
          if (chart && typeof chart.registerMap !== 'function') {
            const mockChina = {
              type: 'FeatureCollection',
              features: [],
            }
            try {
              chart.getModel().setOption({ geo: { map: mockChina } })
            } catch {}
          }
        },
      }}
    />
  )
}
