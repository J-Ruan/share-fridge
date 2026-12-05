export type StorageType = 'chilled' | 'frozen'
export type SlotStatus = 'free' | 'reserved' | 'occupied' | 'maintenance'
export type OrderStatus = 'pending' | 'stored' | 'completed' | 'cancelled'

export interface Fridge {
  id: string
  location: string
  maintenance: boolean
  anomaly: boolean
  /** Active simulated event start. Older saved events may have no timestamp. */
  anomalyStartedAt?: number
}

export interface Slot {
  id: string
  fridgeId: string
  number: number
  type: StorageType
  status: SlotStatus
  /** Separates a compartment repair from whole-device maintenance. */
  serviceHold: boolean
  orderId: string | null
  endsAt: number | null
}

export interface Order {
  id: string
  slotId: string
  fridgeId: string
  type: StorageType
  studentId: string
  status: OrderStatus
  createdAt: number
  endsAt: number
  hours: number
  amount: number
  storedAt: number | null
  completedAt: number | null
  exception: string | null
}

export interface DemoState {
  version: 1
  fridges: Fridge[]
  slots: Slot[]
  orders: Order[]
}
