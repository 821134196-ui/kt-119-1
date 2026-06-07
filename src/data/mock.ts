import type {
  Node,
  Route,
  Carrier,
  DelayReasonCode,
  Waybill,
  NodeTiming,
} from './types'

export const CARRIERS: Carrier[] = [
  { id: 'C001', name: '顺丰速运', type: 'truck', contact: '王经理 138****1001' },
  { id: 'C002', name: '德邦物流', type: 'truck', contact: '李经理 139****1002' },
  { id: 'C003', name: '中铁快运', type: 'rail', contact: '张经理 137****1003' },
  { id: 'C004', name: '中远海运', type: 'sea', contact: '陈经理 136****1004' },
  { id: 'C005', name: '东方航空物流', type: 'air', contact: '赵经理 135****1005' },
]

export const DELAY_REASONS: DelayReasonCode[] = [
  { code: 'TR001', description: '高速拥堵', category: 'traffic', severity: 'medium' },
  { code: 'TR002', description: '交通事故', category: 'traffic', severity: 'high' },
  { code: 'WE001', description: '恶劣天气', category: 'weather', severity: 'high' },
  { code: 'WE002', description: '大雾封路', category: 'weather', severity: 'medium' },
  { code: 'CU001', description: '海关查验', category: 'customs', severity: 'medium' },
  { code: 'CU002', description: '清关延误', category: 'customs', severity: 'high' },
  { code: 'VE001', description: '车辆故障', category: 'vehicle', severity: 'medium' },
  { code: 'VE002', description: '轮胎爆胎', category: 'vehicle', severity: 'low' },
  { code: 'OP001', description: '装卸延迟', category: 'operation', severity: 'low' },
  { code: 'OP002', description: '调度失误', category: 'operation', severity: 'medium' },
  { code: 'OP003', description: '分拣错误', category: 'operation', severity: 'medium' },
  { code: 'OT001', description: '其他原因', category: 'other', severity: 'low' },
]

export const NODES: Node[] = [
  { id: 'N001', name: '北京分拨中心', city: '北京', lng: 116.4074, lat: 39.9042, type: 'hub' },
  { id: 'N002', name: '上海分拨中心', city: '上海', lng: 121.4737, lat: 31.2304, type: 'hub' },
  { id: 'N003', name: '广州分拨中心', city: '广州', lng: 113.2644, lat: 23.1291, type: 'hub' },
  { id: 'N004', name: '深圳分拨中心', city: '深圳', lng: 114.0579, lat: 22.5431, type: 'hub' },
  { id: 'N005', name: '成都分拨中心', city: '成都', lng: 104.0668, lat: 30.5728, type: 'hub' },
  { id: 'N006', name: '武汉分拨中心', city: '武汉', lng: 114.3055, lat: 30.5931, type: 'hub' },
  { id: 'N007', name: '西安分拨中心', city: '西安', lng: 108.9398, lat: 34.3416, type: 'hub' },
  { id: 'N008', name: '杭州分拨中心', city: '杭州', lng: 120.1551, lat: 30.2741, type: 'hub' },
  { id: 'N009', name: '郑州分拨中心', city: '郑州', lng: 113.6254, lat: 34.7466, type: 'hub' },
  { id: 'N010', name: '长沙分拨中心', city: '长沙', lng: 112.9388, lat: 28.2282, type: 'hub' },
  { id: 'N011', name: '天津分拨中心', city: '天津', lng: 117.2010, lat: 39.0842, type: 'hub' },
  { id: 'N012', name: '重庆分拨中心', city: '重庆', lng: 106.5516, lat: 29.5630, type: 'hub' },
]

export const ROUTES: Route[] = [
  { id: 'R001', name: '北京-上海', originNodeId: 'N001', destinationNodeId: 'N002', nodeIds: ['N001', 'N009', 'N008', 'N002'], distanceKm: 1200, plannedHours: 18, carrierId: 'C001', region: '华东', active: true },
  { id: 'R002', name: '上海-广州', originNodeId: 'N002', destinationNodeId: 'N003', nodeIds: ['N002', 'N008', 'N010', 'N003'], distanceKm: 1500, plannedHours: 22, carrierId: 'C002', region: '华南', active: true },
  { id: 'R003', name: '北京-广州', originNodeId: 'N001', destinationNodeId: 'N003', nodeIds: ['N001', 'N009', 'N006', 'N010', 'N003'], distanceKm: 2100, plannedHours: 32, carrierId: 'C001', region: '华南', active: true },
  { id: 'R004', name: '上海-成都', originNodeId: 'N002', destinationNodeId: 'N005', nodeIds: ['N002', 'N006', 'N007', 'N005'], distanceKm: 1950, plannedHours: 30, carrierId: 'C003', region: '西南', active: true },
  { id: 'R005', name: '广州-成都', originNodeId: 'N003', destinationNodeId: 'N005', nodeIds: ['N003', 'N012', 'N005'], distanceKm: 1650, plannedHours: 26, carrierId: 'C002', region: '西南', active: true },
  { id: 'R006', name: '北京-西安', originNodeId: 'N001', destinationNodeId: 'N007', nodeIds: ['N001', 'N011', 'N009', 'N007'], distanceKm: 1100, plannedHours: 16, carrierId: 'C001', region: '西北', active: true },
  { id: 'R007', name: '上海-深圳', originNodeId: 'N002', destinationNodeId: 'N004', nodeIds: ['N002', 'N008', 'N010', 'N004'], distanceKm: 1550, plannedHours: 24, carrierId: 'C005', region: '华南', active: true },
  { id: 'R008', name: '成都-重庆', originNodeId: 'N005', destinationNodeId: 'N012', nodeIds: ['N005', 'N012'], distanceKm: 350, plannedHours: 5, carrierId: 'C003', region: '西南', active: true },
  { id: 'R009', name: '北京-武汉', originNodeId: 'N001', destinationNodeId: 'N006', nodeIds: ['N001', 'N009', 'N006'], distanceKm: 1200, plannedHours: 18, carrierId: 'C002', region: '华中', active: true },
  { id: 'R010', name: '武汉-广州', originNodeId: 'N006', destinationNodeId: 'N003', nodeIds: ['N006', 'N010', 'N003'], distanceKm: 1000, plannedHours: 15, carrierId: 'C001', region: '华中', active: true },
]

function seededRandom(seed: number) {
  let s = seed
  return () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
}

function pad(n: number, len = 2) {
  return String(n).padStart(len, '0')
}

export function generateWaybills(count = 500): Waybill[] {
  const rnd = seededRandom(42)
  const waybills: Waybill[] = []
  const now = new Date('2026-06-07T12:00:00')

  for (let i = 0; i < count; i++) {
    const route = ROUTES[Math.floor(rnd() * ROUTES.length)]
    const carrier = CARRIERS.find(c => c.id === route.carrierId)!
    const daysAgo = Math.floor(rnd() * 14)
    const createdAt = new Date(now.getTime() - daysAgo * 86400000 - Math.floor(rnd() * 86400000))
    const onTime = rnd() > 0.28
    const totalDelayMinutes = onTime ? Math.floor(rnd() * 20) : Math.floor(30 + rnd() * 360)

    const timings: NodeTiming[] = []
    let cursor = new Date(createdAt.getTime())

    for (let j = 0; j < route.nodeIds.length; j++) {
      const nodeId = route.nodeIds[j]
      const isFirst = j === 0
      const isLast = j === route.nodeIds.length - 1
      const legHours = isFirst ? 0.5 : route.plannedHours / (route.nodeIds.length - 1)

      const plannedArrival = new Date(cursor.getTime() + legHours * 3600000)
      const delayAtNode = onTime ? Math.floor(rnd() * 10) : Math.floor(rnd() * (totalDelayMinutes / route.nodeIds.length + 30))
      const actualArrival = new Date(plannedArrival.getTime() + delayAtNode * 60000)

      const plannedDeparture = new Date(plannedArrival.getTime() + (isFirst ? 1 : isLast ? 0 : 1.5) * 3600000)
      const actualDeparture = new Date(plannedDeparture.getTime() + (onTime ? 0 : Math.floor(rnd() * 20)) * 60000)

      let delayReasonCode: string | undefined
      if (delayAtNode > 30) {
        const highSeverity = DELAY_REASONS.filter(r => r.severity === 'high' || r.severity === 'medium')
        delayReasonCode = highSeverity[Math.floor(rnd() * highSeverity.length)].code
      }

      timings.push({
        waybillId: `WB${pad(i + 1, 5)}`,
        nodeId,
        routeId: route.id,
        plannedArrival: plannedArrival.toISOString(),
        actualArrival: isLast && !onTime && rnd() > 0.5 ? undefined : actualArrival.toISOString(),
        plannedDeparture: plannedDeparture.toISOString(),
        actualDeparture: isLast ? undefined : actualDeparture.toISOString(),
        delayMinutes: delayAtNode,
        delayReasonCode,
      })

      cursor = new Date(plannedDeparture.getTime())
    }

    const deliveredAt = timings[timings.length - 1].actualArrival
    let status: Waybill['status']
    if (!deliveredAt) {
      status = totalDelayMinutes > 120 ? 'exception' : 'in_transit'
    } else if (!onTime) {
      status = 'delayed'
    } else {
      status = 'delivered'
    }

    waybills.push({
      id: `WB${pad(i + 1, 5)}`,
      routeId: route.id,
      carrierId: carrier.id,
      weightKg: Math.floor(500 + rnd() * 9500),
      volumeCbm: Math.floor(2 + rnd() * 48),
      cost: Math.floor(route.distanceKm * (1.8 + rnd() * 1.5)),
      status,
      createdAt: createdAt.toISOString(),
      deliveredAt,
      onTime,
      totalDelayMinutes,
      timings,
    })
  }

  return waybills
}

export const WAYBILLS = generateWaybills(500)
