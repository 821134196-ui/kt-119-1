import { WAYBILLS, NODES, ROUTES, CARRIERS, DELAY_REASONS } from './mock'
import type {
  Waybill,
  Node,
  Route,
  Carrier,
  DelayReasonCode,
  DateRange,
  TimeSlot,
} from './types'

export * from './types'

export function getWaybills(range?: DateRange): Waybill[] {
  if (!range) return WAYBILLS
  const start = new Date(range.start).getTime()
  const end = new Date(range.end).getTime()
  return WAYBILLS.filter(wb => {
    const t = new Date(wb.createdAt).getTime()
    return t >= start && t <= end
  })
}

export function getNodes(): Node[] {
  return NODES
}

export function getNode(id: string): Node | undefined {
  return NODES.find(n => n.id === id)
}

export function getRoutes(): Route[] {
  return ROUTES
}

export function getRoute(id: string): Route | undefined {
  return ROUTES.find(r => r.id === id)
}

export function getCarriers(): Carrier[] {
  return CARRIERS
}

export function getCarrier(id: string): Carrier | undefined {
  return CARRIERS.find(c => c.id === id)
}

export function getDelayReasons(): DelayReasonCode[] {
  return DELAY_REASONS
}

export function getDelayReason(code: string): DelayReasonCode | undefined {
  return DELAY_REASONS.find(r => r.code === code)
}

export function getRegions(): string[] {
  return Array.from(new Set(ROUTES.map(r => r.region)))
}

export function getTimeSlot(isoString: string): TimeSlot {
  const hour = new Date(isoString).getHours()
  if (hour >= 6 && hour < 12) return 'morning'
  if (hour >= 12 && hour < 18) return 'afternoon'
  if (hour >= 18 && hour < 24) return 'evening'
  return 'night'
}

export const TIME_SLOT_LABELS: Record<TimeSlot, string> = {
  morning: '早班 06:00-12:00',
  afternoon: '午班 12:00-18:00',
  evening: '晚班 18:00-24:00',
  night: '夜班 00:00-06:00',
}
