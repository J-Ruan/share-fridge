import type { OrderStatus, SlotStatus, StorageType } from './types'

export const rates: Record<StorageType, number> = { chilled: 1, frozen: 1.5 }
export const typeLabels: Record<StorageType, string> = {
  chilled: '冷藏',
  frozen: '冷冻',
}
export const statusLabels: Record<SlotStatus, string> = {
  free: '空闲',
  reserved: '预约中',
  occupied: '使用中',
  maintenance: '维护中',
}
export const orderLabels: Record<OrderStatus, string> = {
  pending: '待存放',
  stored: '存放中',
  completed: '已完成',
  cancelled: '已取消',
}

export function price(type: StorageType, hours: number) {
  if (!Number.isInteger(hours) || hours < 1 || hours > 24) {
    throw new Error('存放时长须为 1 至 24 的整数小时。')
  }
  if (type !== 'chilled' && type !== 'frozen') throw new Error('储存类型无效。')
  return rates[type] * hours
}
