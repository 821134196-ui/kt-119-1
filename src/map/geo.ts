import { getNodes, getRoutes, getWaybills, getNode } from '@/data'
import type { DateRange } from '@/data/types'

export interface RouteLine {
  routeId: string
  routeName: string
  coords: [number, number][]
  delayMinutes: number
  volume: number
  onTimeRate: number
}

export function buildRouteLines(range?: DateRange): RouteLine[] {
  const nodes = getNodes()
  const routes = getRoutes()
  const waybills = getWaybills(range)
  const nodeMap = new Map(nodes.map(n => [n.id, n]))
  const result: RouteLine[] = []

  for (const route of routes) {
    const wbs = waybills.filter(w => w.routeId === route.id)
    if (wbs.length === 0) continue
    const coords: [number, number][] = route.nodeIds
      .map(id => {
        const n = nodeMap.get(id)
        return n ? ([n.lng, n.lat] as [number, number]) : null
      })
      .filter((c): c is [number, number] => c !== null)

    const totalDelay = wbs.reduce((s, w) => s + w.totalDelayMinutes, 0)
    const onTimeCount = wbs.filter(w => w.onTime).length

    result.push({
      routeId: route.id,
      routeName: route.name,
      coords,
      delayMinutes: totalDelay / wbs.length,
      volume: wbs.length,
      onTimeRate: onTimeCount / wbs.length,
    })
  }

  return result
}

export interface NodeHeatPoint {
  nodeId: string
  nodeName: string
  city: string
  lng: number
  lat: number
  delayRate: number
  avgDelayMinutes: number
  volume: number
}

export function buildNodeHeatmap(range?: DateRange): NodeHeatPoint[] {
  const nodes = getNodes()
  const waybills = getWaybills(range)
  const map = new Map<string, { total: number; delayed: number; totalDelay: number }>()

  for (const wb of waybills) {
    for (const t of wb.timings) {
      const e = map.get(t.nodeId) ?? { total: 0, delayed: 0, totalDelay: 0 }
      e.total++
      if (t.delayMinutes > 15) e.delayed++
      e.totalDelay += t.delayMinutes
      map.set(t.nodeId, e)
    }
  }

  const result: NodeHeatPoint[] = []
  for (const node of nodes) {
    const e = map.get(node.id)
    if (!e) continue
    result.push({
      nodeId: node.id,
      nodeName: node.name,
      city: node.city,
      lng: node.lng,
      lat: node.lat,
      delayRate: e.total === 0 ? 0 : e.delayed / e.total,
      avgDelayMinutes: e.total === 0 ? 0 : e.totalDelay / e.total,
      volume: e.total,
    })
  }

  return result
}

export interface ODEntry {
  originId: string
  originName: string
  destinationId: string
  destinationName: string
  volume: number
  avgDelayMinutes: number
  onTimeRate: number
}

export function buildODMatrix(range?: DateRange): ODEntry[] {
  const routes = getRoutes()
  const waybills = getWaybills(range)
  const result: ODEntry[] = []

  for (const route of routes) {
    const wbs = waybills.filter(w => w.routeId === route.id)
    if (wbs.length === 0) continue
    const origin = getNode(route.originNodeId)
    const dest = getNode(route.destinationNodeId)
    if (!origin || !dest) continue

    const totalDelay = wbs.reduce((s, w) => s + w.totalDelayMinutes, 0)
    const onTimeCount = wbs.filter(w => w.onTime).length

    result.push({
      originId: origin.id,
      originName: origin.name,
      destinationId: dest.id,
      destinationName: dest.name,
      volume: wbs.length,
      avgDelayMinutes: totalDelay / wbs.length,
      onTimeRate: onTimeCount / wbs.length,
    })
  }

  return result.sort((a, b) => b.volume - a.volume)
}

export function getAllNodeCitiesForOD(): string[] {
  return getNodes().map(n => n.city)
}
