import { HOUR } from './data'
import { typeLabels } from './pricing'
import type { DemoState, Fridge, Slot, StorageType } from './types'

export function slotCounts(slots: Slot[]) {
  const counts = {
    free: 0,
    occupied: 0,
    maintenance: 0,
    reserved: 0,
    total: slots.length,
  }
  for (const slot of slots) counts[slot.status]++
  return counts
}
const percent = (count: number, total: number) =>
  total ? Math.round((1000 * count) / total) / 10 : 0

export function analytics(state: DemoState, now = Date.now()) {
  const today = new Date(now)
  const dayStart = (offset: number) =>
    new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset)
  const monthStart = (offset: number) =>
    new Date(today.getFullYear(), today.getMonth() + offset, 1)
  const completed = state.orders.filter((order) => order.status === 'completed')
  const daily = Array.from({ length: 7 }, (_, i) => {
    const start = dayStart(i - 6)
    const end = dayStart(i - 5)
    return {
      label: start.getMonth() + 1 + '/' + start.getDate(),
      orders: state.orders.filter(
        (o) => o.createdAt >= start.getTime() && o.createdAt < end.getTime(),
      ).length,
    }
  })
  const months = Array.from({ length: 6 }, (_, i) => {
    const start = monthStart(i - 5)
    const end = monthStart(i - 4)
    const revenue = completed.reduce((total, order) => {
      const date = order.completedAt!
      return (
        total +
        (date >= start.getTime() && date < end.getTime() ? order.amount : 0)
      )
    }, 0)
    return { label: start.getMonth() + 1 + '月', revenue }
  })
  const counts = slotCounts(state.slots)
  const sites = state.fridges.map((fridge) => {
    const { total, occupied, free } = slotCounts(
      state.slots.filter((slot) => slot.fridgeId === fridge.id),
    )
    return {
      label: fridge.location,
      utilization: percent(occupied, total),
      occupied,
      free,
    }
  })
  const types: StorageType[] = ['chilled', 'frozen']
  const demand = types.map((type) => ({
    label: typeLabels[type],
    value: state.orders.filter(
      (o) => o.type === type && o.status !== 'cancelled',
    ).length,
  }))
  const currentMonth = months[months.length - 1]
  return {
    devices: state.fridges.length,
    ...counts,
    activeOrders: counts.occupied + counts.reserved,
    utilization: percent(counts.occupied, counts.total),
    revenue: completed.reduce((total, o) => total + o.amount, 0),
    daily,
    months,
    sites,
    demand,
    monthRevenue: currentMonth.revenue,
  }
}

export const temperatureTargets = { chilled: 4, frozen: -18 }
const readingTime = new Intl.DateTimeFormat('zh-CN', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})
export function temperatures(fridge: Fridge, now = Date.now()) {
  const hour = Math.floor(now / HOUR)
  const offset = Number(fridge.id.slice(1))
  return Array.from({ length: 12 }, (_, i) => {
    const time = hour - 11 + i
    const timestamp = i === 11 ? now : time * HOUR
    const start = fridge.anomalyStartedAt
    let abnormal = 0
    if (fridge.anomaly) {
      if (start === undefined) abnormal = Math.max(0, i - 8) * 1.5
      else if (timestamp >= start)
        abnormal = Math.min(4.5, 3 + Math.floor((timestamp - start) / HOUR) * 0.75)
    }
    const chilled =
      temperatureTargets.chilled +
      Math.sin(time * 1.3 + offset) * 0.45 +
      abnormal
    const frozen =
      temperatureTargets.frozen +
      Math.cos(time + offset) * 0.65 +
      abnormal * 1.2
    return {
      timestamp,
      label: readingTime.format(timestamp),
      chilled: Number(chilled.toFixed(1)),
      frozen: Number(frozen.toFixed(1)),
    }
  })
}
