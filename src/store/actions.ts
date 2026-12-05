import { createDemoData, HOUR, initialRepairs, STUDENT_ID } from './data'
import { change } from './persistence'
import { price } from './pricing'
import type { DemoState, Fridge, Order, Slot } from './types'

function fridgeById(state: DemoState, id: string) {
  const fridge = state.fridges.find((item) => item.id === id)
  if (!fridge) throw new Error('找不到此设备。')
  return fridge
}
function slotById(state: DemoState, id: string) {
  const slot = state.slots.find((item) => item.id === id)
  if (!slot) throw new Error('找不到此储物格。')
  return slot
}
function orderById(state: DemoState, id: string) {
  const order = state.orders.find((item) => item.id === id)
  if (!order) throw new Error('此订单已不存在，请刷新订单列表。')
  return order
}
function updateIdleSlot(state: DemoState, slot: Slot) {
  slot.status =
    slot.serviceHold || fridgeById(state, slot.fridgeId).maintenance
      ? 'maintenance'
      : 'free'
  slot.orderId = null
  slot.endsAt = null
}

export function reservationBlockReason(fridge: Fridge, slot?: Slot) {
  if (fridge.anomaly) return '设备模拟温度异常，已暂停新预约。'
  if (fridge.maintenance) return '设备正在维护，已暂停新预约。'
  if (slot?.status === 'maintenance') return '储物格正在维护，请选择其他空闲格。'
  if (slot && slot.status !== 'free') return '储物格已被占用，请选择其他空闲格。'
  return null
}

export const actions = {
  reserve(slotId: string, hours: number) {
    return change((state) => {
      const slot = slotById(state, slotId)
      const reason = reservationBlockReason(fridgeById(state, slot.fridgeId), slot)
      if (reason) throw new Error(reason)
      const amount = price(slot.type, hours)
      const createdAt = Date.now()
      const bytes = crypto.getRandomValues(new Uint8Array(5))
      const suffix = Array.from(bytes, (byte) =>
        byte.toString(16).padStart(2, '0'),
      )
        .join('')
        .toUpperCase()
      const order: Order = {
        id: 'XC-' + createdAt.toString(36).toUpperCase() + '-' + suffix,
        slotId,
        fridgeId: slot.fridgeId,
        type: slot.type,
        studentId: STUDENT_ID,
        status: 'pending',
        createdAt,
        endsAt: createdAt + hours * HOUR,
        hours,
        amount,
        storedAt: null,
        completedAt: null,
        exception: null,
      }
      state.orders.unshift(order)
      slot.orderId = order.id
      slot.status = 'reserved'
      slot.endsAt = order.endsAt
      return order
    })
  },
  store(orderId: string) {
    return change((state) => {
      const order = orderById(state, orderId)
      if (order.status !== 'pending')
        throw new Error('仅待存放订单可以确认存放。')
      order.status = 'stored'
      order.storedAt = Math.max(Date.now(), order.createdAt)
      order.endsAt = order.storedAt + order.hours * HOUR
      const slot = slotById(state, order.slotId)
      slot.status = 'occupied'
      slot.endsAt = order.endsAt
    })
  },
  extend(orderId: string, additionalHours: number) {
    return change((state) => {
      const order = orderById(state, orderId)
      if (order.status !== 'pending' && order.status !== 'stored')
        throw new Error('此订单已结束，无法延长。')
      if (!Number.isInteger(additionalHours) || additionalHours < 1)
        throw new Error('延长时长须为正整数小时。')
      const hours = order.hours + additionalHours
      order.amount = price(order.type, hours)
      order.hours = hours
      order.endsAt += additionalHours * HOUR
      slotById(state, order.slotId).endsAt = order.endsAt
    })
  },
  collect(orderId: string) {
    return change((state) => {
      const order = orderById(state, orderId)
      if (order.status !== 'stored') throw new Error('仅存放中的订单可以取出。')
      order.status = 'completed'
      order.completedAt = Math.max(Date.now(), order.storedAt!)
      order.exception = null
      updateIdleSlot(state, slotById(state, order.slotId))
    })
  },
  cancel(orderId: string) {
    return change((state) => {
      const order = orderById(state, orderId)
      if (order.status !== 'pending') throw new Error('仅待存放订单可以取消。')
      order.status = 'cancelled'
      order.exception = null
      updateIdleSlot(state, slotById(state, order.slotId))
    })
  },
  setSlotMaintenance(slotId: string, maintenance: boolean) {
    return change((state) => {
      const slot = slotById(state, slotId)
      if (slot.orderId)
        throw new Error('该储物格有关联订单，请先完成取件或取消预约。')
      if (fridgeById(state, slot.fridgeId).maintenance)
        throw new Error('请先结束整机维护。')
      slot.serviceHold = maintenance
      updateIdleSlot(state, slot)
    })
  },
  setDeviceMaintenance(fridgeId: string, maintenance: boolean) {
    return change((state) => {
      fridgeById(state, fridgeId).maintenance = maintenance
      for (const slot of state.slots)
        if (slot.fridgeId === fridgeId && !slot.orderId)
          updateIdleSlot(state, slot)
    })
  },
  setAnomaly(
    fridgeId: string,
    anomaly: boolean,
    expected?: { startedAt: number | undefined },
  ) {
    return change((state) => {
      const fridge = fridgeById(state, fridgeId)
      if (
        !anomaly &&
        fridge.anomaly &&
        expected &&
        fridge.anomalyStartedAt !== expected.startedAt
      )
        throw new Error('设备出现了新的模拟温度异常，请重新复检后再恢复。')
      if (anomaly && !fridge.anomaly) fridge.anomalyStartedAt = Date.now()
      if (!anomaly) delete fridge.anomalyStartedAt
      fridge.anomaly = anomaly
    })
  },
  resolveException(orderId: string) {
    return change((state) => {
      const order = orderById(state, orderId)
      if (!order.exception) throw new Error('此订单当前没有待处理异常。')
      order.exception = null
    })
  },
  clearOrders() {
    return change((state) => {
      state.orders = []
      for (const slot of state.slots) updateIdleSlot(state, slot)
    })
  },
  restoreDevices() {
    return change((state) => {
      for (const fridge of state.fridges) {
        fridge.maintenance = false
        fridge.anomaly = false
        delete fridge.anomalyStartedAt
      }
      for (const slot of state.slots) {
        if (slot.orderId) continue
        slot.serviceHold = initialRepairs.has(slot.id)
        updateIdleSlot(state, slot)
      }
    })
  },
  reset() {
    return change((state) => {
      Object.assign(state, createDemoData())
    })
  },
}
