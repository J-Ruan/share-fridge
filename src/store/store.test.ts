// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { HOUR } from './data'
import {
  actions,
  analytics,
  getSnapshot,
  price,
  STORAGE_KEY,
  STUDENT_ID,
  subscribe,
  temperatures,
} from './index'

beforeEach(async () => {
  localStorage.clear()
  await actions.reset()
})

describe('共享冰箱模拟业务', () => {
  it('首次启动按点位初始化，每个点位各有十个冷藏和冷冻格，学生能查看历史记录', async () => {
    localStorage.removeItem(STORAGE_KEY)
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull()
    const state = getSnapshot()
    await vi.waitFor(() =>
      expect(localStorage.getItem(STORAGE_KEY)).not.toBeNull(),
    )
    expect(state.fridges.map((f) => f.location)).toEqual([
      '东区宿舍',
      '西区宿舍',
      '第一教学区',
    ])
    for (const fridge of state.fridges) {
      for (const type of ['frozen', 'chilled']) {
        expect(
          state.slots.filter(
            (s) => s.fridgeId === fridge.id && s.type === type,
          ),
        ).toHaveLength(10)
      }
    }
    expect(
      state.orders.some(
        (o) => o.studentId === STUDENT_ID && o.status === 'completed',
      ),
    ).toBe(true)
  })

  it('预约、存放、延长、取出同步变更库存，结算预订的模拟金额', async () => {
    await actions.clearOrders()
    const order = await actions.reserve('A01-11', 2)
    const slot = () => getSnapshot().slots.find((s) => s.id === 'A01-11')
    expect(slot()).toMatchObject({ status: 'reserved', orderId: order.id })
    expect(analytics(getSnapshot())).toMatchObject({
      activeOrders: 1,
      occupied: 0,
      revenue: 0,
    })
    await expect(actions.collect(order.id)).rejects.toThrow()
    await actions.store(order.id)
    expect(slot()?.status).toBe('occupied')
    await actions.extend(order.id, 22)
    expect(getSnapshot().orders[0]).toMatchObject({ hours: 24, amount: 36 })
    await expect(actions.extend(order.id, 1)).rejects.toThrow()
    await expect(actions.setSlotMaintenance('A01-11', true)).rejects.toThrow()
    await actions.collect(order.id)
    expect(slot()).toMatchObject({
      status: 'free',
      orderId: null,
      endsAt: null,
    })
    expect(analytics(getSnapshot())).toMatchObject({
      activeOrders: 0,
      revenue: 36,
      monthRevenue: 36,
    })
    await expect(actions.collect(order.id)).rejects.toThrow()
    expect(
      JSON.parse(localStorage.getItem(STORAGE_KEY)!).orders[0].status,
    ).toBe('completed')
  })

  it('并发预约仅允许一份订单占用指定储物格，取消后方可重新预约', async () => {
    const results = await Promise.allSettled([
      actions.reserve('A01-01', 4),
      actions.reserve('A01-01', 5),
    ])
    expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(1)
    const slot = getSnapshot().slots.find((s) => s.id === 'A01-01')!
    await actions.cancel(slot.orderId!)
    await expect(actions.reserve(slot.id, 2)).resolves.toMatchObject({
      status: 'pending',
    })
  })

  it('设备维护保留现有订单和单格维护标记，允许取出并继续禁用该格', async () => {
    await actions.setSlotMaintenance('A01-01', true)
    await expect(actions.reserve('A01-01', 1)).rejects.toThrow()
    const order = await actions.reserve('A02-01', 1)
    await actions.store(order.id)
    await actions.setDeviceMaintenance('A02', true)
    await actions.collect(order.id)
    await expect(actions.reserve('A02-01', 1)).rejects.toThrow()
    await actions.setDeviceMaintenance('A01', true)
    await actions.setDeviceMaintenance('A01', false)
    await expect(actions.reserve('A01-01', 1)).rejects.toThrow()
    await actions.restoreDevices()
    await expect(actions.reserve('A01-01', 1)).resolves.toHaveProperty('id')
  })

  it('模拟温度异常暂停两个温区的新预约，已存放订单可以取出，复检后可再预约', async () => {
    await actions.clearOrders()
    const order = await actions.reserve('A01-01', 2)
    await actions.store(order.id)
    await actions.setAnomaly('A01', true)

    await expect(actions.reserve('A01-03', 1)).rejects.toThrow('模拟温度异常')
    await expect(actions.reserve('A01-11', 1)).rejects.toThrow('模拟温度异常')
    await expect(actions.reserve('A02-01', 1)).resolves.toHaveProperty('id')
    await expect(actions.collect(order.id)).resolves.toBeUndefined()
    await expect(actions.reserve('A01-01', 1)).rejects.toThrow('模拟温度异常')

    await actions.setAnomaly('A01', false)
    await expect(actions.reserve('A01-01', 1)).resolves.toHaveProperty('id')
    await expect(actions.reserve('A01-20', 1)).rejects.toThrow('维护')
  })

  it('模拟读数只在记录的异常开始时间之后偏离目标', async () => {
    const normal = getSnapshot().fridges[0]
    await actions.setAnomaly(normal.id, true)
    const fridge = JSON.parse(localStorage.getItem(STORAGE_KEY)!).fridges[0]
    expect(fridge.anomalyStartedAt).toBeGreaterThan(0)
    const samples = temperatures(fridge, fridge.anomalyStartedAt)
    expect(samples.slice(0, -1)).toEqual(
      temperatures(normal, fridge.anomalyStartedAt).slice(0, -1),
    )
    expect(samples.at(-1)).toMatchObject({ timestamp: fridge.anomalyStartedAt })
    expect(samples.at(-1)!.chilled).toBeGreaterThan(6)
    await actions.setAnomaly(normal.id, false)
    expect(getSnapshot().fridges[0]).not.toHaveProperty('anomalyStartedAt')
  })

  it('已有的 v1 异常快照没有开始时间也能暂停预约并保留订单', async () => {
    const order = await actions.reserve('A01-01', 1)
    await actions.store(order.id)
    const legacy = JSON.parse(localStorage.getItem(STORAGE_KEY)!)
    legacy.fridges[0].anomaly = true
    localStorage.setItem(STORAGE_KEY, JSON.stringify(legacy))

    expect(getSnapshot().fridges[0]).toMatchObject({ anomaly: true })
    expect(getSnapshot().fridges[0]).not.toHaveProperty('anomalyStartedAt')
    expect(getSnapshot().orders).toEqual(expect.arrayContaining([
      expect.objectContaining({ id: order.id, status: 'stored' }),
    ]))
    await expect(actions.reserve('A01-03', 1)).rejects.toThrow('模拟温度异常')
    await expect(actions.collect(order.id)).resolves.toBeUndefined()
  })

  it('较早的复检确认不能解除后来触发的模拟温度暂停', async () => {
    const eventStart = Date.now()
    const clock = vi.spyOn(Date, 'now').mockReturnValue(eventStart)
    try {
      await actions.setAnomaly('A01', true)
      await actions.setAnomaly('A01', false, { startedAt: eventStart })
      clock.mockReturnValue(eventStart + HOUR)
      await actions.setAnomaly('A01', true)

      await expect(actions.setAnomaly('A01', false, { startedAt: eventStart }))
        .rejects.toThrow('新的模拟温度异常')
      await expect(actions.reserve('A01-01', 1)).rejects.toThrow('暂停新预约')
      await actions.setAnomaly('A01', false, { startedAt: eventStart + HOUR })
      await expect(actions.reserve('A01-01', 1)).resolves.toHaveProperty('id')
    } finally {
      clock.mockRestore()
    }
  })

  it('清空订单释放储物格，重置恢复历史和设备数据', async () => {
    await actions.setAnomaly('A01', true)
    expect(
      temperatures(getSnapshot().fridges[0]).at(-1)!.chilled,
    ).toBeGreaterThan(6)
    await actions.clearOrders()
    expect(getSnapshot().orders).toHaveLength(0)
    expect(getSnapshot().slots.every((s) => s.orderId === null)).toBe(true)
    await actions.reset()
    expect(getSnapshot().orders.length).toBeGreaterThan(20)
    expect(getSnapshot().fridges[0].anomaly).toBe(false)
  })

  it('外部标签页写入触发订阅更新，同页操作也通知订阅者', async () => {
    const original = localStorage.getItem(STORAGE_KEY)!
    const listener = vi.fn()
    const unsubscribe = subscribe(listener)
    await actions.clearOrders()
    expect(listener).toHaveBeenCalled()
    listener.mockClear()
    localStorage.setItem(STORAGE_KEY, original)
    window.dispatchEvent(
      new StorageEvent('storage', { key: STORAGE_KEY, newValue: original }),
    )
    expect(listener).toHaveBeenCalled()
    expect(getSnapshot().orders.length).toBeGreaterThan(0)
    unsubscribe()
  })

  it.each([
    '{broken',
    '{"version":5}',
    '{"version":1,"fridges":[],"slots":[],"orders":[]}',
  ])('恢复不兼容或损坏的数据', async (raw) => {
    localStorage.setItem(STORAGE_KEY, raw)
    expect(getSnapshot().slots).toHaveLength(60)
    await expect(actions.reserve('A01-01', 1)).resolves.toMatchObject({
      amount: 1,
    })
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).fridges).toHaveLength(
      3,
    )
  })

  it('按温区计费并校验时长边界', () => {
    expect(price('chilled', 1)).toBe(1)
    expect(price('frozen', 24)).toBe(36)
    for (const invalid of [0, 25, NaN, 1.4])
      expect(() => price('chilled', invalid)).toThrow()
  })

  it('异常订单处理保留订单和存放状态并清除异常提示', async () => {
    const flagged = getSnapshot().orders.find((o) => o.exception)!
    await actions.resolveException(flagged.id)
    expect(getSnapshot().orders.find((o) => o.id === flagged.id)).toMatchObject(
      { exception: null, status: flagged.status },
    )
  })
})
