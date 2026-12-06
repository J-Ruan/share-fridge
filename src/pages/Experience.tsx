import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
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
import {
  CAMPUS_DEMO_LABEL,
  price,
  reservationBlockReason,
  STUDENT_ID,
  useFridgeStore,
} from '../store'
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
  const [params, setParams] = useSearchParams()
  const { key: locationKey, state: locationState } = useLocation()
  const navigate = useNavigate()
  const [request, setRequest] = useState<DialogRequest | null>(null)
  const [toast, setToast] = useState('')
  const [now, setNow] = useState(Date.now)
  const nextSection = useRef<string | null>(null)
  const site = params.get('site')
  const zone = params.get('zone')
  const filter = zone === 'chilled' || zone === 'frozen' ? zone : 'all'
  const sharedOrderId = params.get('order')
  const fridge = state.fridges.find((f) => f.id === site)
  const orders = state.orders.filter((o) => o.studentId === STUDENT_ID)
  const sharedOrder = orders.find((o) => o.id === sharedOrderId)
  const dialog: DialogRequest | null = request ?? (
    sharedOrder ? { action: 'details', id: sharedOrder.id } : null
  )
  const toStore = orders.filter((o) => o.status === 'pending').length
  const toCollect = orders.filter((o) => o.status === 'stored').length
  const hasActiveOrders = toStore + toCollect > 0
  const history = params.get('orders') === 'history'
  const freeCount = state.fridges.reduce((sum, device) => {
    if (reservationBlockReason(device)) return sum
    return sum + state.slots.filter(
      (s) => s.fridgeId === device.id && s.status === 'free',
    ).length
  }, 0)
  useEffect(() => setRequest(null), [locationKey])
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
    if (dialog?.id || !nextSection.current) return
    goToSection(nextSection.current)
    nextSection.current = null
  }, [dialog?.id, params])
  function updateParams(update: (next: URLSearchParams) => void, replace = false) {
    const next = new URLSearchParams(params)
    update(next)
    setParams(next, { replace })
  }
  function openSite(id: string | null) {
    nextSection.current = 'xc-student-top'
    updateParams((next) => {
      if (id) next.set('site', id)
      else next.delete('site')
    })
  }
  function setFilter(type: TypeFilter) {
    updateParams((next) => {
      if (type === 'all') next.delete('zone')
      else next.set('zone', type)
    })
  }
  function quickBook(type: StorageType) {
    if (type === filter) {
      goToSection('xc-station-list')
      return
    }
    nextSection.current = 'xc-station-list'
    setFilter(type)
  }
  function closeOrderDetails() {
    if (locationState?.fromStudentOrders === true) navigate(-1)
    else updateParams((next) => next.delete('order'), true)
  }
  function closeDialog() {
    if (request) setRequest(null)
    else closeOrderDetails()
  }
  function setHistory(show: boolean) {
    updateParams((next) => {
      if (show) next.set('orders', 'history')
      else next.delete('orders')
    }, true)
  }
  function openCurrentOrders() {
    if (history) {
      nextSection.current = 'xc-my-orders'
      setHistory(false)
    } else goToSection('xc-my-orders')
  }
  const orderSection = (
    <Orders
      fridges={state.fridges}
      orders={orders}
      history={history}
      setHistory={setHistory}
      orderHref={(id) => {
        const next = new URLSearchParams(params)
        next.set('order', id)
        return '?' + next.toString()
      }}
      onAction={(action, order) => setRequest({ action, id: order.id })}
      now={now}
    />
  )
  return (
    <main className="xc-student xc-student-page">
      <div id="xc-student-top" className="xc-shell" tabIndex={-1}>
        {sharedOrderId && !sharedOrder && (
          <div className="xc-warning" role="status">
            当前浏览器未找到此模拟订单。
            <button className="xc-text" onClick={closeOrderDetails}>
              关闭提示
            </button>
          </div>
        )}
        {hasActiveOrders && (
          <div className="xc-active-summary">
            <div>
              <strong>进行中的模拟订单</strong>
              <small>{[
                toStore ? `${toStore} 笔待存放` : null,
                toCollect ? `${toCollect} 笔待取件` : null,
              ].filter(Boolean).join(' · ')}</small>
            </div>
            <button className="xc-secondary" onClick={openCurrentOrders}>
              查看当前订单
            </button>
          </div>
        )}
        {!fridge ? (
          <>
            <section className="xc-student-hero ui-glass ui-enter">
              <div className="xc-hero-copy">
                <div className="xc-page-top">
                  <span className="xc-hero-campus">
                    <MapPin size={15} /> {CAMPUS_DEMO_LABEL}
                  </span>
                  <span className="xc-simulation">模拟服务</span>
                </div>
                <h1>校园共享冰箱</h1>
                <p>按小时预约储物格，冷藏或冷冻食品。</p>
                <div className="xc-overview">
                  <span><b>{state.fridges.length}</b> 个校园点位</span>
                  <span>
                    <i className="xc-dot" /> <b>{freeCount}</b> 格可预约
                  </span>
                </div>
                <div className="xc-quick">
                  <button
                    className="xc-primary"
                    onClick={() => quickBook('chilled')}
                    aria-controls="xc-station-list"
                  >
                    <Thermometer size={19} />
                    <span>
                      预约冷藏
                      <small>{price('chilled', 1)} 元 / 小时</small>
                    </span>
                    <ArrowUpRight size={15} className="xc-quick-arrow" />
                  </button>
                  <button
                    className="xc-secondary"
                    onClick={() => quickBook('frozen')}
                    aria-controls="xc-station-list"
                  >
                    <Snowflake size={19} />
                    <span>
                      预约冷冻
                      <small>{price('frozen', 1)} 元 / 小时</small>
                    </span>
                    <ArrowUpRight size={15} className="xc-quick-arrow" />
                  </button>
                </div>
              </div>
              <CampusMap onSelect={(id) => openSite(id)} />
            </section>
            {hasActiveOrders && orderSection}
            <StationCards
              fridges={state.fridges}
              slots={state.slots}
              filter={filter}
              setFilter={setFilter}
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
            onBook={(s) => setRequest({ action: 'reserve', id: s.id })}
            onSite={openSite}
          />
        )}
        {(fridge || !hasActiveOrders) && orderSection}
        <Guide />
      </div>
      <nav className="xc-mobile-nav ui-glass" aria-label="学生服务">
        <button
          type="button"
          className="xc-nav-campus"
          onClick={() => (fridge ? openSite(null) : goToSection('xc-station-list'))}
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
          onClose={closeDialog}
          onSuccess={(message) => {
            if (dialog.action === 'reserve') {
              nextSection.current = 'xc-my-orders'
              if (history) setHistory(false)
            }
            setRequest(null)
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
