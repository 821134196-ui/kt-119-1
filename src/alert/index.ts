import { getWaybills, getNodes, getDelayReason, getDelayReasons } from '@/data'
import type { DateRange, Waybill, NodeTiming } from '@/data/types'

export type AlertLevel = 'info' | 'warning' | 'critical'

export interface AlertItem {
  id: string
  level: AlertLevel
  type: 'timing' | 'cluster' | 'node' | 'carrier'
  title: string
  description: string
  metric?: number
  threshold?: number
  timestamp: string
  relatedIds: string[]
}

export interface TimingViolation {
  waybillId: string
  routeName: string
  overMinutes: number
  plannedHours: number
  actualHours: number
  nodeName?: string
}

export function detectTimingViolations(range?: DateRange, thresholdHours = 6): TimingViolation[] {
  const waybills = getWaybills(range)
  const result: TimingViolation[] = []

  for (const wb of waybills) {
    if (!wb.deliveredAt) continue
    const actualHours = (new Date(wb.deliveredAt).getTime() - new Date(wb.createdAt).getTime()) / 3600000
    const plannedFromData = wb.totalDelayMinutes / 60
    if (actualHours - (actualHours - plannedFromData) > thresholdHours || wb.totalDelayMinutes > thresholdHours * 60) {
      let worstNode: string | undefined
      let worstDelay = 0
      const allNodes = getNodes()
      for (const t of wb.timings) {
        if (t.delayMinutes > worstDelay) {
          worstDelay = t.delayMinutes
          const node = allNodes.find(n => n.id === t.nodeId)
          worstNode = node?.name
        }
      }
      result.push({
        waybillId: wb.id,
        routeName: wb.routeId,
        overMinutes: wb.totalDelayMinutes,
        plannedHours: actualHours - wb.totalDelayMinutes / 60,
        actualHours,
        nodeName: worstNode,
      })
    }
  }

  return result.sort((a, b) => b.overMinutes - a.overMinutes)
}

export interface DelayCluster {
  nodeId: string
  nodeName: string
  city: string
  count: number
  totalMinutes: number
  avgMinutes: number
  reasonSummary: { code: string; description: string; count: number }[]
  window: string
}

export function detectDelayClusters(range?: DateRange, minCount = 5): DelayCluster[] {
  const waybills = getWaybills(range)
  const nodeMap = new Map<string, { timings: NodeTiming[]; waybillIds: string[] }>()

  for (const wb of waybills) {
    for (const t of wb.timings) {
      if (t.delayMinutes > 30) {
        const e = nodeMap.get(t.nodeId) ?? { timings: [], waybillIds: [] }
        e.timings.push(t)
        if (!e.waybillIds.includes(wb.id)) e.waybillIds.push(wb.id)
        nodeMap.set(t.nodeId, e)
      }
    }
  }

  const result: DelayCluster[] = []
  for (const [nodeId, e] of nodeMap) {
    if (e.timings.length < minCount) continue
    const node = getNodes().find(n => n.id === nodeId)
    if (!node) continue

    const reasonMap = new Map<string, number>()
    for (const t of e.timings) {
      if (!t.delayReasonCode) continue
      reasonMap.set(t.delayReasonCode, (reasonMap.get(t.delayReasonCode) ?? 0) + 1)
    }
    const reasonSummary = Array.from(reasonMap.entries())
      .map(([code, count]) => {
        const r = getDelayReason(code)
        return { code, description: r?.description ?? code, count }
      })
      .sort((a, b) => b.count - a.count)
      .slice(0, 3)

    result.push({
      nodeId,
      nodeName: node.name,
      city: node.city,
      count: e.timings.length,
      totalMinutes: e.timings.reduce((s, t) => s + t.delayMinutes, 0),
      avgMinutes: e.timings.reduce((s, t) => s + t.delayMinutes, 0) / e.timings.length,
      reasonSummary,
      window: range ? `${range.start} ~ ${range.end}` : '近14天',
    })
  }

  return result.sort((a, b) => b.count - a.count)
}

export function generateAlerts(range?: DateRange): AlertItem[] {
  const alerts: AlertItem[] = []
  const now = new Date().toISOString()

  const violations = detectTimingViolations(range, 4)
  if (violations.length > 0) {
    const critical = violations.filter(v => v.overMinutes > 240)
    alerts.push({
      id: 'alert-timing-overall',
      level: critical.length > 5 ? 'critical' : 'warning',
      type: 'timing',
      title: `时效超标运单 ${violations.length} 单`,
      description: `其中严重超标（>4小时）${critical.length} 单，请关注运输环节`,
      metric: violations.length,
      threshold: 10,
      timestamp: now,
      relatedIds: violations.slice(0, 20).map(v => v.waybillId),
    })
  }

  const clusters = detectDelayClusters(range, 4)
  for (const c of clusters.slice(0, 5)) {
    alerts.push({
      id: `alert-cluster-${c.nodeId}`,
      level: c.avgMinutes > 120 ? 'critical' : c.avgMinutes > 60 ? 'warning' : 'info',
      type: 'cluster',
      title: `${c.nodeName} 延迟异常集中`,
      description: `${c.count} 次延迟，平均 ${c.avgMinutes.toFixed(0)} 分钟，主要原因：${c.reasonSummary[0]?.description ?? '未知'}`,
      metric: c.avgMinutes,
      threshold: 60,
      timestamp: now,
      relatedIds: [c.nodeId],
    })
  }

  const waybills = getWaybills(range)
  const statusCount: Record<string, number> = {}
  for (const wb of waybills) {
    statusCount[wb.status] = (statusCount[wb.status] ?? 0) + 1
  }
  const exceptionCount = statusCount['exception'] ?? 0
  if (exceptionCount > 3) {
    alerts.push({
      id: 'alert-exception-count',
      level: exceptionCount > 10 ? 'critical' : 'warning',
      type: 'carrier',
      title: `异常运单 ${exceptionCount} 单`,
      description: '存在大量异常状态运单，建议排查承运商与调度问题',
      metric: exceptionCount,
      threshold: 3,
      timestamp: now,
      relatedIds: [],
    })
  }

  return alerts.sort((a, b) => {
    const rank = { critical: 0, warning: 1, info: 2 }
    return rank[a.level] - rank[b.level]
  })
}

export function getDelayReasonDistribution(range?: DateRange) {
  const waybills = getWaybills(range)
  const reasons = getDelayReasons()
  const map = new Map<string, number>()
  for (const wb of waybills) {
    for (const t of wb.timings) {
      if (t.delayReasonCode) {
        map.set(t.delayReasonCode, (map.get(t.delayReasonCode) ?? 0) + 1)
      }
    }
  }
  return reasons.map(r => ({
    code: r.code,
    description: r.description,
    category: r.category,
    severity: r.severity,
    count: map.get(r.code) ?? 0,
  })).filter(r => r.count > 0).sort((a, b) => b.count - a.count)
}
