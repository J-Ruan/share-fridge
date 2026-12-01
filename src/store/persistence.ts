import { useSyncExternalStore } from 'react'
import { createDemoData } from './data'
import { isDemoState } from './validation'
import type { DemoState } from './types'

export const STORAGE_KEY = 'xiancunzhan.demo.v1'
const changedEvent = 'xiancunzhan:change'
const lockName = STORAGE_KEY + '.write'
let cachedRaw: string | null | undefined
let cachedState: DemoState | undefined
let initializing = false
let dbPromise: Promise<IDBDatabase> | undefined

// On browsers without Web Locks a read/write IDB transaction serializes synchronous
// localStorage critical sections across tabs. Business data stays in localStorage.
function lockDatabase() {
  if (!dbPromise) {
    dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open(lockName, 1)
      request.onupgradeneeded = () => request.result.createObjectStore('mutex')
      request.onerror = () => reject(request.error)
      request.onsuccess = () => resolve(request.result)
    }).catch((error) => {
      dbPromise = undefined
      throw error
    })
  }
  return dbPromise
}

async function exclusive<T>(work: () => T): Promise<T> {
  if (navigator.locks) return navigator.locks.request(lockName, work)
  if (typeof indexedDB !== 'undefined') {
    const db = await lockDatabase()
    return new Promise<T>((resolve, reject) => {
      const transaction = db.transaction('mutex', 'readwrite')
      let value: T
      let workError: unknown
      const request = transaction.objectStore('mutex').get('writer')
      request.onsuccess = () => {
        try {
          value = work()
        } catch (error) {
          workError = error
          transaction.abort()
        }
      }
      transaction.oncomplete = () => resolve(value)
      transaction.onabort = () => reject(workError ?? transaction.error)
      transaction.onerror = () => reject(transaction.error)
    })
  }
  // Single-context environments without either browser coordination API.
  return work()
}

function decode(raw: string | null): DemoState | null {
  if (raw === null) return null
  try {
    const parsed: unknown = JSON.parse(raw)
    return isDemoState(parsed) ? parsed : null
  } catch {
    return null
  }
}

function save(next: DemoState) {
  const raw = JSON.stringify(next)
  try {
    window.localStorage.setItem(STORAGE_KEY, raw)
  } catch {
    throw new Error('浏览器未能保存演示数据，请检查站点存储权限或可用空间。')
  }
  cachedState = next
  cachedRaw = raw
  window.dispatchEvent(new CustomEvent(changedEvent))
}

function readRaw() {
  try {
    return window.localStorage.getItem(STORAGE_KEY)
  } catch {
    throw new Error('浏览器存储不可用，请允许此站点保存演示数据。')
  }
}

export function getSnapshot(): DemoState {
  let raw: string | null
  try {
    raw = readRaw()
  } catch {
    return (cachedState ??= createDemoData())
  }
  if (raw === cachedRaw && cachedState) return cachedState
  const parsed = decode(raw)
  cachedRaw = raw
  cachedState = parsed ?? createDemoData()
  if (!parsed && !initializing) {
    initializing = true
    const initial = cachedState
    // An overlapping first visit or recovery cannot overwrite a booking made in another tab.
    void Promise.resolve()
      .then(() =>
        exclusive(() => {
          if (!decode(readRaw())) save(initial)
        }),
      )
      .catch(() => {
        /* A write action surfaces a storage error to the user. */
      })
      .finally(() => {
        initializing = false
      })
  }
  return cachedState
}

export function subscribe(listener: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) listener()
  }
  window.addEventListener('storage', onStorage)
  window.addEventListener(changedEvent, listener)
  return () => {
    window.removeEventListener('storage', onStorage)
    window.removeEventListener(changedEvent, listener)
  }
}

export function useFridgeStore() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

export function change<T>(update: (draft: DemoState) => T): Promise<T> {
  return exclusive(() => {
    const raw = readRaw()
    const current = decode(raw) ?? createDemoData()
    const result = update(current)
    save(current)
    return result
  })
}

export function exportBackup(state: DemoState) {
  const blob = new Blob([JSON.stringify(state, null, 2)], {
    type: 'application/json;charset=utf-8',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download =
    '鲜存站-模拟数据-' + new Date().toISOString().slice(0, 10) + '.json'
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
