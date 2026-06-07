export type WaybillStatus = 'in_transit' | 'delivered' | 'delayed' | 'exception'

export interface Node {
  id: string
  name: string
  city: string
  lng: number
  lat: number
  type: 'origin' | 'hub' | 'destination'
}

export interface Route {
  id: string
  name: string
  originNodeId: string
  destinationNodeId: string
  nodeIds: string[]
  distanceKm: number
  plannedHours: number
  carrierId: string
  region: string
  active: boolean
}

export interface Carrier {
  id: string
  name: string
  type: 'truck' | 'rail' | 'air' | 'sea'
  contact: string
}

export interface DelayReasonCode {
  code: string
  description: string
  category: 'traffic' | 'weather' | 'customs' | 'vehicle' | 'operation' | 'other'
  severity: 'low' | 'medium' | 'high'
}

export interface NodeTiming {
  waybillId: string
  nodeId: string
  routeId: string
  plannedArrival: string
  actualArrival?: string
  plannedDeparture: string
  actualDeparture?: string
  delayMinutes: number
  delayReasonCode?: string
}

export interface Waybill {
  id: string
  routeId: string
  carrierId: string
  weightKg: number
  volumeCbm: number
  cost: number
  status: WaybillStatus
  createdAt: string
  deliveredAt?: string
  onTime: boolean
  totalDelayMinutes: number
  timings: NodeTiming[]
}

export interface DateRange {
  start: string
  end: string
}

export type TimeSlot = 'morning' | 'afternoon' | 'evening' | 'night'
