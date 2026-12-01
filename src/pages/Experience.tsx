import { useEffect, useRef, useState } from 'react'
import {
  ArrowUpRight,
  CheckCircle2,
  MapPin,
  Snowflake,
  Thermometer,
  X,
} from 'lucide-react'
import { price, slotCounts, STUDENT_ID, useFridgeStore } from '../store'
import type { StorageType } from '../store/types'
import CampusMap from '../features/student/CampusMap'
import {
  Guide,
  StationCards,
  StationGrid,
  type TypeFilter,
} from '../features/student/Stations'
import { Orders } from '../features/student/Orders'
import BookingDialog, {
  type DialogRequest,
} from '../features/student/BookingDialog'
import '../features/student/student.css'

export default function Experience() {
  const state = useFridgeStore()
  const [site, setSite] = useState<string | null>(null)
  const [filter, setFilter] = useState<TypeFilter>('all')
  const [dialog, setDialog] = useState<DialogRequest | null>(null)
  const [toast, setToast] = useState('')
  const [history, setHistory] = useState(false)
  const [now, setNow] = useState(Date.now)
  const top = useRef<HTMLDivElement>(null)
  const focusAfterNavigation = useRef(false)
  const counts = slotCounts(state.slots)
  const fridge = state.fridges.find((f) => f.id === site)
  const orders = state.orders.filter((o) => o.studentId === STUDENT_ID)
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60000)
    return () => clearInterval(timer)
  }, [])
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(''), 4500)
    return () => clearTimeout(timer)
  }, [toast])
  useEffect(() => {
    if (!focusAfterNavigation.current) return
    top.current?.focus({ preventScroll: true })
    top.current?.scrollIntoView?.({ behavior: 'instant', block: 'start' })
    focusAfterNavigation.current = false
  }, [site])
  function openSite(id: string | null, type: TypeFilter = 'all') {
    focusAfterNavigation.current = true
    setFilter(type)
    setSite(id)
  }
  function quickBook(type: StorageType) {
    const first = state.slots.find(
      (s) =>
        s.type === type &&
        s.status === 'free' &&
        !state.fridges.find((f) => f.id === s.fridgeId)?.maintenance,
    )
    openSite(first?.fridgeId ?? state.fridges[0].id, type)
  }
  return (
    <main className="xc-student xc-student-page">
      <div className="xc-shell" ref={top} tabIndex={-1}>
        {!fridge ? (
          <>
            <div className="xc-page-top">
              <span>
                <MapPin size={16} /> 星河大学
              </span>
              <span className="xc-simulation">
                <i /> 学生端体验 · 模拟数据
              </span>
            </div>
            <section className="xc-student-hero">
              <div className="xc-hero-copy">
                <h1>校园共享冰箱</h1>
                <p>
                  {state.fridges.length} 个校园点位，当前有{' '}
                  <strong>{counts.free}</strong> 个空闲储物格。
                </p>
                <div className="xc-quick">
                  <button
                    className="xc-primary"
                    onClick={() => quickBook('chilled')}
                  >
                    <Thermometer size={17} /> 预约冷藏{' '}
                    <ArrowUpRight size={14} />
                  </button>
                  <button
                    className="xc-secondary"
                    onClick={() => quickBook('frozen')}
                  >
                    <Snowflake size={17} /> 预约冷冻 <ArrowUpRight size={14} />
                  </button>
                </div>
                <small>
                  冷藏 {price('chilled', 1)} 元 / 小时 <i /> 冷冻{' '}
                  {price('frozen', 1)} 元 / 小时
                </small>
              </div>
              <CampusMap onSelect={(id) => openSite(id)} />
            </section>
            <StationCards
              fridges={state.fridges}
              slots={state.slots}
              onSelect={(id) => openSite(id)}
            />
          </>
        ) : (
          <StationGrid
            fridge={fridge}
            slots={state.slots}
            filter={filter}
            setFilter={setFilter}
            onBack={() => openSite(null)}
            onBook={(s) => setDialog({ action: 'reserve', id: s.id })}
            onSite={(id) => openSite(id, filter)}
          />
        )}
        <Orders
          fridges={state.fridges}
          orders={orders}
          history={history}
          setHistory={setHistory}
          onAction={(action, order) => setDialog({ action, id: order.id })}
          now={now}
        />
        <Guide />
      </div>
      {dialog && (
        <BookingDialog
          key={dialog.id + dialog.action}
          request={dialog}
          state={state}
          onClose={() => setDialog(null)}
          onSuccess={(message) => {
            setDialog(null)
            setToast(message)
            setNow(Date.now())
            if (dialog.action === 'reserve') {
              setHistory(false)
              requestAnimationFrame(() =>
                document
                  .getElementById('xc-my-orders')
                  ?.scrollIntoView?.({ behavior: 'instant', block: 'start' }),
              )
            }
          }}
        />
      )}
      {toast && (
        <div className="xc-toast" role="status">
          <CheckCircle2 size={18} />
          <span>{toast}</span>
          <button onClick={() => setToast('')} aria-label="关闭提示">
            <X size={15} />
          </button>
        </div>
      )}
    </main>
  )
}
