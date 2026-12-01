import { useEffect, useRef, useState } from 'react'
import {
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  ClipboardList,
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

function goToSection(id: string) {
  const section = document.getElementById(id)
  section?.focus({ preventScroll: true })
  section?.scrollIntoView?.({ behavior: 'instant', block: 'start' })
}

export default function Experience() {
  const state = useFridgeStore()
  const [site, setSite] = useState<string | null>(null)
  const [filter, setFilter] = useState<TypeFilter>('all')
  const [dialog, setDialog] = useState<DialogRequest | null>(null)
  const [toast, setToast] = useState('')
  const [history, setHistory] = useState(false)
  const [now, setNow] = useState(Date.now)
  const nextSection = useRef<string | null>(null)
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
    if (dialog || !nextSection.current) return
    goToSection(nextSection.current)
    nextSection.current = null
  }, [dialog, site])
  function openSite(id: string | null, type: TypeFilter = 'all') {
    nextSection.current = 'xc-student-top'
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
      <div id="xc-student-top" className="xc-shell" tabIndex={-1}>
        {!fridge ? (
          <>
            <section className="xc-student-hero ui-enter">
              <div className="xc-hero-copy">
                <div className="xc-page-top">
                  <span className="xc-hero-campus">
                    <MapPin size={15} /> 星河大学
                  </span>
                  <span className="xc-simulation">模拟服务</span>
                </div>
                <h1>校园共享冰箱</h1>
                <p>按小时预约储物格，冷藏或冷冻食品。</p>
                <div className="xc-overview">
                  <span><b>{state.fridges.length}</b> 个校园点位</span>
                  <span>
                    <i className="xc-dot" /> <b>{counts.free}</b> 格空闲
                  </span>
                </div>
                <div className="xc-quick">
                  <button
                    className="xc-primary"
                    onClick={() => quickBook('chilled')}
                    aria-label="预约冷藏"
                    aria-describedby="xc-chilled-rate"
                  >
                    <Thermometer size={19} />
                    <span>
                      预约冷藏
                      <small id="xc-chilled-rate">{price('chilled', 1)} 元 / 小时</small>
                    </span>
                    <ArrowUpRight size={15} className="xc-quick-arrow" />
                  </button>
                  <button
                    className="xc-secondary"
                    onClick={() => quickBook('frozen')}
                    aria-label="预约冷冻"
                    aria-describedby="xc-frozen-rate"
                  >
                    <Snowflake size={19} />
                    <span>
                      预约冷冻
                      <small id="xc-frozen-rate">{price('frozen', 1)} 元 / 小时</small>
                    </span>
                    <ArrowUpRight size={15} className="xc-quick-arrow" />
                  </button>
                </div>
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
            fridges={state.fridges}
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
      <nav className="xc-mobile-nav ui-glass" aria-label="学生服务">
        <button
          type="button"
          className="xc-nav-campus"
          onClick={() => (fridge ? openSite(null) : goToSection('xc-student-top'))}
        >
          <MapPin size={19} aria-hidden="true" /> 点位
        </button>
        <button
          type="button"
          className="xc-nav-orders"
          onClick={() => goToSection('xc-my-orders')}
        >
          <ClipboardList size={19} aria-hidden="true" /> 订单
        </button>
        <button
          type="button"
          className="xc-nav-guide"
          onClick={() => goToSection('xc-guide')}
        >
          <BookOpen size={19} aria-hidden="true" /> 指南
        </button>
      </nav>
      {dialog && (
        <BookingDialog
          key={dialog.id + dialog.action}
          request={dialog}
          state={state}
          onClose={() => setDialog(null)}
          onSuccess={(message) => {
            if (dialog.action === 'reserve') {
              nextSection.current = 'xc-my-orders'
              setHistory(false)
            }
            setDialog(null)
            setToast(message)
            setNow(Date.now())
          }}
        />
      )}
      {toast && (
        <div className="xc-toast ui-glass ui-enter" role="status">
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
