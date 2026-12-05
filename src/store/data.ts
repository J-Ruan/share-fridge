import { price } from './pricing'
import type { DemoState, Order, Slot } from './types'

export const STUDENT_ID = '星河体验生'
export const HOUR = 3_600_000
export const CAMPUS_DEMO_LABEL = '校园演示点位'
export const campusSites = [
  { id: 'A01', location: '东区宿舍' },
  { id: 'A02', location: '西区宿舍' },
  { id: 'A03', location: '第一教学区' },
]
export const initialRepairs = new Set(['A01-20', 'A02-09', 'A03-17'])
export const slotId = (fridgeId: string, number: number) =>
  fridgeId + '-' + String(number).padStart(2, '0')

export function createDemoData(now = Date.now()): DemoState {
  const fridges = campusSites.map((site) => ({
    ...site,
    maintenance: false,
    anomaly: false,
  }))
  const slots = fridges.flatMap((fridge) =>
    Array.from({ length: 20 }, (_, i): Slot => {
      const number = i + 1
      const id = slotId(fridge.id, number)
      const serviceHold = initialRepairs.has(id)
      return {
        id,
        fridgeId: fridge.id,
        number,
        type: number <= 10 ? 'chilled' : 'frozen',
        serviceHold,
        status: serviceHold ? 'maintenance' : 'free',
        orderId: null,
        endsAt: null,
      }
    }),
  )
  const orders: Order[] = []
  function append(
    slot: Slot,
    status: Order['status'],
    createdAt: number,
    hours: number,
  ): Order {
    const index = orders.length
    const endsAt = createdAt + hours * HOUR
    const order: Order = {
      id: 'XC-S' + String(index + 1).padStart(5, '0'),
      fridgeId: slot.fridgeId,
      slotId: slot.id,
      type: slot.type,
      status,
      studentId: '模拟学生 ' + String((index % 59) + 1).padStart(2, '0'),
      hours,
      amount: price(slot.type, hours),
      createdAt,
      endsAt,
      storedAt:
        status === 'pending' || status === 'cancelled' ? null : createdAt,
      completedAt: status === 'completed' ? endsAt : null,
      exception: null,
    }
    orders.push(order)
    if (status === 'pending' || status === 'stored') {
      slot.orderId = order.id
      slot.endsAt = order.endsAt
      slot.status = status === 'pending' ? 'reserved' : 'occupied'
    }
    return order
  }
  // Deterministic offsets retain a varied six-month history on any presentation date.
  for (let day = 150; day >= 1; day -= day > 14 ? 4 : 1) {
    const count = 2 + ((day * 7) % 9)
    for (let j = 0; j < count; j++) {
      const slot = slots[(day * 13 + j * 7) % slots.length]
      const createdAt = now - (day * 24 + j) * HOUR
      const status = (day + j) % 17 === 0 ? 'cancelled' : 'completed'
      const order = append(slot, status, createdAt, 1 + ((day + j * 3) % 8))
      if (day === 1 && j === 0) order.studentId = STUDENT_ID
    }
  }
  const initialActive = [
    [2, 5, 8, 12, 15, 18, 19],
    [3, 4, 7, 12, 16, 18],
    [2, 6, 7, 10, 14, 19],
  ]
  for (const [site, numbers] of initialActive.entries()) {
    for (const [i, number] of numbers.entries()) {
      const pending = (i + site) % 4 === 0
      const secondsPast = pending ? 640 : 3900 + 300 * i
      const order = append(
        slots[site * 20 + number - 1],
        pending ? 'pending' : 'stored',
        now - secondsPast * 1000,
        3 + (i % 5),
      )
      if (site === 0 && i === 1) {
        // One genuinely overdue seed order demonstrates the operator's exception workflow.
        order.createdAt -= 6 * HOUR
        order.storedAt = order.createdAt
        order.endsAt -= 6 * HOUR
        order.exception = '存放超时，请联系模拟学生确认取件。'
        slots[site * 20 + number - 1].endsAt = order.endsAt
      }
    }
  }
  orders.sort((a, b) => b.createdAt - a.createdAt)
  return { version: 1, fridges, slots, orders }
}
