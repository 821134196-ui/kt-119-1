import { getWaybills, getRoutes, getNodes, getDelayReasons, getCarrier } from '@/data'
import type { Waybill, DateRange } from '@/data/types'

export interface OverallMetrics {
  totalWaybills: number
  onTimeRate: number
  avgTransitHours: number
  avgCostPerKm: number
  totalDelayHours: number
  exceptionCount: number
}

export function calcOverallMetrics(range?: DateRange): OverallMetrics {
  const waybills = getWaybills(range)
  const routes = getRoutes()
  const routeMap = new Map(routes.map(r => [r.id, r]))

  let totalTransitHours = 0
  let deliveredCount = 0
  let totalCost = 0
  let totalKm = 0
  let onTimeCount = 0
  let totalDelayMinutes = 0
  let exceptionCount = 0

  for (const wb of waybills) {
    const route = routeMap.get(wb.routeId)
    if (!route) continue

    if (wb.deliveredAt) {
      const hours = (new Date(wb.deliveredAt).getTime() - new Date(wb.createdAt).getTime()) / 3600000
      totalTransitHours += hours
      deliveredCount++
    }

    totalCost += wb.cost
    totalKm += route.distanceKm
    totalDelayMinutes += wb.totalDelayMinutes
    if (wb.onTime) onTimeCount++
    if (wb.status === 'exception') exceptionCount++
  }

  return {
    totalWaybills: waybills.length,
    onTimeRate: waybills.length === 0 ? 0 : onTimeCount / waybills.length,
    avgTransitHours: deliveredCount === 0 ? 0 : totalTransitHours / deliveredCount,
    avgCostPerKm: totalKm === 0 ? 0 : totalCost / totalKm,
    totalDelayHours: totalDelayMinutes / 60,
    exceptionCount,
  }
}

export interface RouteOnTimeStat {
  routeId: string
  routeName: string
  totalWaybills: number
  onTimeCount: number
  onTimeRate: number
  avgDelayMinutes: number
  plannedHours: number
  actualAvgHours: number
  carrierName: string
  distanceKm: number
  costPerKm: number
}

export function calcRouteOnTimeStats(range?: DateRange): RouteOnTimeStat[] {
  const waybills = getWaybills(range)
  const routes = getRoutes()
  const result: RouteOnTimeStat[] = []

  for (const route of routes) {
    const wbs = waybills.filter(w => w.routeId === route.id)
    if (wbs.length === 0) continue

    const onTimeCount = wbs.filter(w => w.onTime).length
    const totalDelay = wbs.reduce((s, w) => s + w.totalDelayMinutes, 0)
    let actualHours = 0
    let delivered = 0
    for (const w of wbs) {
      if (w.deliveredAt) {
        actualHours += (new Date(w.deliveredAt).getTime() - new Date(w.createdAt).getTime()) / 3600000
        delivered++
      }
    }
    const totalCost = wbs.reduce((s, w) => s + w.cost, 0)
    const carrier = getCarrier(route.carrierId)

    result.push({
      routeId: route.id,
      routeName: route.name,
      totalWaybills: wbs.length,
      onTimeCount,
      onTimeRate: onTimeCount / wbs.length,
      avgDelayMinutes: totalDelay / wbs.length,
      plannedHours: route.plannedHours,
      actualAvgHours: delivered === 0 ? route.plannedHours : actualHours / delivered,
      carrierName: carrier?.name ?? '未知',
      distanceKm: route.distanceKm,
      costPerKm: (route.distanceKm * wbs.length) === 0 ? 0 : totalCost / (route.distanceKm * wbs.length),
    })
  }

  return result.sort((a, b) => a.onTimeRate - b.onTimeRate)
}

export interface NodeBottleneckStat {
  nodeId: string
  nodeName: string
  city: string
  totalPassed: number
  delayedCount: number
  delayRate: number
  avgDelayMinutes: number
  maxDelayMinutes: number
}

export function calcNodeBottlenecks(range?: DateRange): NodeBottleneckStat[] {
  const waybills = getWaybills(range)
  const nodes = getNodes()
  const map = new Map<string, { total: number; delayed: number; delays: number[] }>()

  for (const wb of waybills) {
    for (const t of wb.timings) {
      const entry = map.get(t.nodeId) ?? { total: 0, delayed: 0, delays: [] }
      entry.total++
      if (t.delayMinutes > 15) {
        entry.delayed++
      }
      entry.delays.push(t.delayMinutes)
      map.set(t.nodeId, entry)
    }
  }

  const result: NodeBottleneckStat[] = []
  for (const node of nodes) {
    const entry = map.get(node.id)
    if (!entry || entry.total === 0) continue
    result.push({
      nodeId: node.id,
      nodeName: node.name,
      city: node.city,
      totalPassed: entry.total,
      delayedCount: entry.delayed,
      delayRate: entry.delayed / entry.total,
      avgDelayMinutes: entry.delays.reduce((s, d) => s + d, 0) / entry.delays.length,
      maxDelayMinutes: Math.max(...entry.delays),
    })
  }

  return result.sort((a, b) => b.avgDelayMinutes - a.avgDelayMinutes)
}

export interface DelayReasonStat {
  code: string
  description: string
  category: string
  severity: string
  count: number
  totalMinutes: number
  avgMinutes: number
}

export function calcDelayReasonStats(range?: DateRange): DelayReasonStat[] {
  const waybills = getWaybills(range)
  const reasons = getDelayReasons()
  const map = new Map<string, { count: number; total: number }>()

  for (const wb of waybills) {
    for (const t of wb.timings) {
      if (!t.delayReasonCode) continue
      const entry = map.get(t.delayReasonCode) ?? { count: 0, total: 0 }
      entry.count++
      entry.total += t.delayMinutes
      map.set(t.delayReasonCode, entry)
    }
  }

  const result: DelayReasonStat[] = []
  for (const r of reasons) {
    const entry = map.get(r.code)
    if (!entry) continue
    result.push({
      code: r.code,
      description: r.description,
      category: r.category,
      severity: r.severity,
      count: entry.count,
      totalMinutes: entry.total,
      avgMinutes: entry.total / entry.count,
    })
  }

  return result.sort((a, b) => b.totalMinutes - a.totalMinutes)
}

export function calcAvgTransitHoursTrend(range?: DateRange): { date: string; hours: number; onTimeRate: number }[] {
  const waybills = getWaybills(range)
  const map = new Map<string, { total: number; count: number; onTime: number; wbs: Waybill[] }>()

  for (const wb of waybills) {
    if (!wb.deliveredAt) continue
    const date = wb.createdAt.slice(0, 10)
    const hours = (new Date(wb.deliveredAt).getTime() - new Date(wb.createdAt).getTime()) / 3600000
    const entry = map.get(date) ?? { total: 0, count: 0, onTime: 0, wbs: [] }
    entry.total += hours
    entry.count++
    if (wb.onTime) entry.onTime++
    entry.wbs.push(wb)
    map.set(date, entry)
  }

  const dates = Array.from(map.keys()).sort()
  return dates.map(d => {
    const e = map.get(d)!
    return {
      date: d,
      hours: e.total / e.count,
      onTimeRate: e.onTime / e.wbs.length,
    }
  })
}
