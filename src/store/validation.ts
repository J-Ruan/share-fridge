import { campusSites, HOUR, slotId } from './data'
import { rates } from './pricing'
import type { DemoState, Order } from './types'

const record = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null
const timestamp = (value: unknown): value is number =>
  typeof value === 'number' &&
  Number.isSafeInteger(value) &&
  value >= 0 &&
  value <= 8.64e15
const nonempty = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0

function validOrder(value: unknown): value is Order {
  if (
    !record(value) ||
    !nonempty(value.id) ||
    !nonempty(value.studentId) ||
    !nonempty(value.slotId) ||
    !nonempty(value.fridgeId) ||
    (value.type !== 'chilled' && value.type !== 'frozen') ||
    typeof value.hours !== 'number' ||
    !Number.isInteger(value.hours) ||
    value.hours < 1 ||
    value.hours > 24 ||
    value.amount !== rates[value.type] * value.hours ||
    !timestamp(value.createdAt) ||
    !timestamp(value.endsAt) ||
    (value.exception !== null && !nonempty(value.exception))
  )
    return false

  if (
    value.storedAt !== null &&
    (!timestamp(value.storedAt) || value.storedAt < value.createdAt)
  )
    return false
  const start = value.storedAt ?? value.createdAt
  if (value.endsAt !== start + value.hours * HOUR) return false
  switch (value.status) {
    case 'pending':
    case 'cancelled':
      return value.storedAt === null && value.completedAt === null
    case 'stored':
      return value.storedAt !== null && value.completedAt === null
    case 'completed':
      return (
        value.storedAt !== null &&
        timestamp(value.completedAt) &&
        value.completedAt >= value.storedAt
      )
    default:
      return false
  }
}

export function isDemoState(value: unknown): value is DemoState {
  if (
    !record(value) ||
    value.version !== 1 ||
    !Array.isArray(value.fridges) ||
    !Array.isArray(value.slots) ||
    !Array.isArray(value.orders)
  )
    return false
  const fridges: unknown[] = value.fridges
  if (fridges.length !== campusSites.length) return false

  const devices = new Map<string, boolean>()
  for (const item of fridges) {
    if (
      !record(item) ||
      typeof item.id !== 'string' ||
      devices.has(item.id) ||
      !campusSites.some(
        (s) => s.id === item.id && s.location === item.location,
      ) ||
      typeof item.maintenance !== 'boolean' ||
      typeof item.anomaly !== 'boolean' ||
      (item.anomalyStartedAt !== undefined &&
        (!item.anomaly || !timestamp(item.anomalyStartedAt)))
    )
      return false
    devices.set(item.id, item.maintenance)
  }

  const slots = new Map<string, Record<string, unknown>>()
  for (const item of value.slots as unknown[]) {
    if (
      !record(item) ||
      typeof item.fridgeId !== 'string' ||
      !devices.has(item.fridgeId) ||
      typeof item.number !== 'number' ||
      !Number.isInteger(item.number) ||
      item.number < 1 ||
      item.number > 20 ||
      typeof item.id !== 'string' ||
      item.id !== slotId(item.fridgeId, item.number) ||
      slots.has(item.id) ||
      item.type !== (item.number <= 10 ? 'chilled' : 'frozen') ||
      typeof item.serviceHold !== 'boolean'
    )
      return false
    slots.set(item.id, item)
  }
  if (slots.size !== campusSites.length * 20) return false

  const orderIds = new Set<string>()
  const active = new Map<string, Order>()
  for (const item of value.orders as unknown[]) {
    if (!validOrder(item) || orderIds.has(item.id)) return false
    const slot = slots.get(item.slotId)
    if (!slot || item.type !== slot.type || item.fridgeId !== slot.fridgeId)
      return false
    orderIds.add(item.id)
    if (item.status === 'pending' || item.status === 'stored') {
      if (active.has(item.slotId)) return false
      active.set(item.slotId, item)
    }
  }
  for (const [id, slot] of slots) {
    const order = active.get(id)
    if (order) {
      if (
        slot.orderId !== order.id ||
        slot.endsAt !== order.endsAt ||
        slot.serviceHold ||
        slot.status !== (order.status === 'pending' ? 'reserved' : 'occupied')
      )
        return false
    } else {
      const held = slot.serviceHold || devices.get(slot.fridgeId as string)
      if (
        slot.orderId !== null ||
        slot.endsAt !== null ||
        slot.status !== (held ? 'maintenance' : 'free')
      )
        return false
    }
  }
  return true
}
