import { getWaybills, getCarriers, getRoutes, getTimeSlot, TIME_SLOT_LABELS } from '@/data'
import type { DateRange, TimeSlot } from '@/data/types'

export interface CarrierCompareStat {
  carrierId: string
  carrierName: string
  type: string
  totalWaybills: number
  onTimeRate: number
  avgDelayMinutes: number
  avgCostPerKm: number
  avgTransitHours: number
}

export function compareCarriers(range?: DateRange): CarrierCompareStat[] {
  const waybills = getWaybills(range)
  const carriers = getCarriers()
  const routes = getRoutes()
  const routeMap = new Map(routes.map(r => [r.id, r]))
  const result: CarrierCompareStat[] = []

  for (const c of carriers) {
    const wbs = waybills.filter(w => w.carrierId === c.id)
    if (wbs.length === 0) continue
    const onTime = wbs.filter(w => w.onTime).length
    const totalDelay = wbs.reduce((s, w) => s + w.totalDelayMinutes, 0)
    const totalCost = wbs.reduce((s, w) => s + w.cost, 0)
    const totalKm = wbs.reduce((s, w) => s + (routeMap.get(w.routeId)?.distanceKm ?? 0), 0)
    let transitHours = 0
    let delivered = 0
    for (const w of wbs) {
      if (w.deliveredAt) {
        transitHours += (new Date(w.deliveredAt).getTime() - new Date(w.createdAt).getTime()) / 3600000
        delivered++
      }
    }
    result.push({
      carrierId: c.id,
      carrierName: c.name,
      type: c.type,
      totalWaybills: wbs.length,
      onTimeRate: onTime / wbs.length,
      avgDelayMinutes: totalDelay / wbs.length,
      avgCostPerKm: totalKm === 0 ? 0 : totalCost / totalKm,
      avgTransitHours: delivered === 0 ? 0 : transitHours / delivered,
    })
  }

  return result
}

export interface TimeSlotCompareStat {
  slot: TimeSlot
  label: string
  totalWaybills: number
  onTimeRate: number
  avgDelayMinutes: number
}

export function compareTimeSlots(range?: DateRange): TimeSlotCompareStat[] {
  const waybills = getWaybills(range)
  const slots: TimeSlot[] = ['morning', 'afternoon', 'evening', 'night']
  return slots.map(slot => {
    const wbs = waybills.filter(w => getTimeSlot(w.createdAt) === slot)
    const onTime = wbs.filter(w => w.onTime).length
    const totalDelay = wbs.reduce((s, w) => s + w.totalDelayMinutes, 0)
    return {
      slot,
      label: TIME_SLOT_LABELS[slot],
      totalWaybills: wbs.length,
      onTimeRate: wbs.length === 0 ? 0 : onTime / wbs.length,
      avgDelayMinutes: wbs.length === 0 ? 0 : totalDelay / wbs.length,
    }
  })
}

export interface RegionCompareStat {
  region: string
  totalWaybills: number
  onTimeRate: number
  avgDelayMinutes: number
  avgCostPerKm: number
  totalKm: number
}

export function compareRegions(range?: DateRange): RegionCompareStat[] {
  const waybills = getWaybills(range)
  const routes = getRoutes()
  const routeMap = new Map(routes.map(r => [r.id, r]))
  const regionMap = new Map<string, { wbs: typeof waybills; cost: number; km: number }>()

  for (const wb of waybills) {
    const route = routeMap.get(wb.routeId)
    if (!route) continue
    const e = regionMap.get(route.region) ?? { wbs: [], cost: 0, km: 0 }
    e.wbs.push(wb)
    e.cost += wb.cost
    e.km += route.distanceKm
    regionMap.set(route.region, e)
  }

  const result: RegionCompareStat[] = []
  for (const [region, e] of regionMap) {
    const onTime = e.wbs.filter(w => w.onTime).length
    const totalDelay = e.wbs.reduce((s, w) => s + w.totalDelayMinutes, 0)
    result.push({
      region,
      totalWaybills: e.wbs.length,
      onTimeRate: e.wbs.length === 0 ? 0 : onTime / e.wbs.length,
      avgDelayMinutes: e.wbs.length === 0 ? 0 : totalDelay / e.wbs.length,
      avgCostPerKm: e.km === 0 ? 0 : e.cost / e.km,
      totalKm: e.km,
    })
  }

  return result.sort((a, b) => b.totalWaybills - a.totalWaybills)
}
