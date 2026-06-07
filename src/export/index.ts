import {
  calcOverallMetrics,
  calcRouteOnTimeStats,
  calcNodeBottlenecks,
  calcDelayReasonStats,
  calcAvgTransitHoursTrend,
} from '@/analysis'
import { compareCarriers, compareRegions } from '@/comparison'
import { generateAlerts } from '@/alert'
import type { DateRange } from '@/data/types'
import { formatNumber, formatPercent, formatHours } from '@/lib/utils'

export interface WeeklyReport {
  generatedAt: string
  range: DateRange
  overall: {
    totalWaybills: number
    onTimeRate: number
    avgTransitHours: number
    avgCostPerKm: number
    totalDelayHours: number
    exceptionCount: number
  }
  topRoutes: {
    best: { name: string; rate: number; count: number }[]
    worst: { name: string; rate: number; count: number }[]
  }
  bottlenecks: { node: string; city: string; delayRate: number; avgDelay: number }[]
  reasons: { description: string; category: string; count: number; avgMinutes: number }[]
  carriers: { name: string; onTimeRate: number; count: number; costPerKm: number }[]
  regions: { region: string; onTimeRate: number; count: number }[]
  alerts: { level: string; title: string; description: string }[]
  trend: { date: string; hours: number; onTimeRate: number }[]
}

export function buildWeeklyReport(range: DateRange): WeeklyReport {
  const overall = calcOverallMetrics(range)
  const routeStats = calcRouteOnTimeStats(range)
  const bottlenecks = calcNodeBottlenecks(range).slice(0, 5)
  const reasons = calcDelayReasonStats(range).slice(0, 6)
  const carriers = compareCarriers(range)
  const regions = compareRegions(range)
  const alerts = generateAlerts(range).slice(0, 8)
  const trend = calcAvgTransitHoursTrend(range)

  const sorted = [...routeStats].sort((a, b) => b.onTimeRate - a.onTimeRate)

  return {
    generatedAt: new Date().toISOString(),
    range,
    overall,
    topRoutes: {
      best: sorted.slice(0, 5).map(r => ({ name: r.routeName, rate: r.onTimeRate, count: r.totalWaybills })),
      worst: sorted.slice(-5).reverse().map(r => ({ name: r.routeName, rate: r.onTimeRate, count: r.totalWaybills })),
    },
    bottlenecks: bottlenecks.map(b => ({
      node: b.nodeName,
      city: b.city,
      delayRate: b.delayRate,
      avgDelay: b.avgDelayMinutes,
    })),
    reasons: reasons.map(r => ({
      description: r.description,
      category: r.category,
      count: r.count,
      avgMinutes: r.avgMinutes,
    })),
    carriers: carriers.map(c => ({
      name: c.carrierName,
      onTimeRate: c.onTimeRate,
      count: c.totalWaybills,
      costPerKm: c.avgCostPerKm,
    })),
    regions: regions.map(r => ({
      region: r.region,
      onTimeRate: r.onTimeRate,
      count: r.totalWaybills,
    })),
    alerts: alerts.map(a => ({ level: a.level, title: a.title, description: a.description })),
    trend,
  }
}

export function reportToMarkdown(report: WeeklyReport): string {
  const lines: string[] = []
  lines.push(`# 物流运营周报`)
  lines.push('')
  lines.push(`> 生成时间：${new Date(report.generatedAt).toLocaleString('zh-CN')}`)
  lines.push(`> 统计周期：${report.range.start} 至 ${report.range.end}`)
  lines.push('')
  lines.push(`## 一、整体运营指标`)
  lines.push('')
  lines.push('| 指标 | 数值 |')
  lines.push('| --- | --- |')
  lines.push(`| 总运单量 | ${report.overall.totalWaybills} 单 |`)
  lines.push(`| 准时率 | ${formatPercent(report.overall.onTimeRate)} |`)
  lines.push(`| 平均时效 | ${formatHours(report.overall.avgTransitHours)} |`)
  lines.push(`| 平均成本/公里 | ¥${formatNumber(report.overall.avgCostPerKm)} |`)
  lines.push(`| 总延迟时长 | ${report.overall.totalDelayHours.toFixed(1)} 小时 |`)
  lines.push(`| 异常运单 | ${report.overall.exceptionCount} 单 |`)
  lines.push('')
  lines.push(`## 二、线路表现 TOP/BOTTOM 5`)
  lines.push('')
  lines.push(`### 准时率最佳`)
  lines.push('')
  lines.push('| 线路 | 准时率 | 运单量 |')
  lines.push('| --- | --- | --- |')
  report.topRoutes.best.forEach(r => {
    lines.push(`| ${r.name} | ${formatPercent(r.rate)} | ${r.count} |`)
  })
  lines.push('')
  lines.push(`### 准时率最差`)
  lines.push('')
  lines.push('| 线路 | 准时率 | 运单量 |')
  lines.push('| --- | --- | --- |')
  report.topRoutes.worst.forEach(r => {
    lines.push(`| ${r.name} | ${formatPercent(r.rate)} | ${r.count} |`)
  })
  lines.push('')
  lines.push(`## 三、节点瓶颈 TOP 5`)
  lines.push('')
  lines.push('| 节点 | 城市 | 延迟率 | 平均延迟(分钟) |')
  lines.push('| --- | --- | --- | --- |')
  report.bottlenecks.forEach(b => {
    lines.push(`| ${b.node} | ${b.city} | ${formatPercent(b.delayRate)} | ${b.avgDelay.toFixed(0)} |`)
  })
  lines.push('')
  lines.push(`## 四、延迟原因分布`)
  lines.push('')
  lines.push('| 原因 | 分类 | 发生次数 | 平均延迟(分钟) |')
  lines.push('| --- | --- | --- | --- |')
  report.reasons.forEach(r => {
    lines.push(`| ${r.description} | ${r.category} | ${r.count} | ${r.avgMinutes.toFixed(0)} |`)
  })
  lines.push('')
  lines.push(`## 五、承运商对比`)
  lines.push('')
  lines.push('| 承运商 | 运单量 | 准时率 | 成本/公里(¥) |')
  lines.push('| --- | --- | --- | --- |')
  report.carriers.forEach(c => {
    lines.push(`| ${c.name} | ${c.count} | ${formatPercent(c.onTimeRate)} | ${formatNumber(c.costPerKm)} |`)
  })
  lines.push('')
  lines.push(`## 六、区域对比`)
  lines.push('')
  lines.push('| 区域 | 运单量 | 准时率 |')
  lines.push('| --- | --- | --- |')
  report.regions.forEach(r => {
    lines.push(`| ${r.region} | ${r.count} | ${formatPercent(r.onTimeRate)} |`)
  })
  lines.push('')
  lines.push(`## 七、预警事项`)
  lines.push('')
  report.alerts.forEach(a => {
    const icon = a.level === 'critical' ? '🔴' : a.level === 'warning' ? '🟡' : '🔵'
    lines.push(`- ${icon} **${a.title}**：${a.description}`)
  })
  lines.push('')
  return lines.join('\n')
}

export function downloadReport(report: WeeklyReport, filename = '物流运营周报.md') {
  const md = reportToMarkdown(report)
  const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
