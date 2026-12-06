import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  MapPin,
  X,
} from 'lucide-react'
import {
  STUDENT_ID,
  useFridgeStore,
} from '../store'
import CampusMap from '../features/student/CampusMap'
import {
  Guide,
  StationList,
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
  const [nextOrder, ...otherActiveOrders] = orders
    .filter((order) => order.status === 'pending' || order.status === 'stored')
    .sort((a, b) => a.endsAt - b.endsAt || a.id.localeCompare(b.id))
  const history = params.get('orders') === 'history'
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
  function openGuide() {
    const guide = document.querySelector<HTMLDetailsElement>('#xc-guide')
    if (guide) guide.open = true
    goToSection('xc-guide')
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
        {nextOrder && (
          <section className="xc-active-summary" aria-label="下一步">
            <div>
              <p className="xc-task-label">
                {nextOrder.status === 'stored' ? '待取件' : '待存放'}
                <span className="xc-simulation">模拟订单</span>
              </p>
              <strong>
                {state.fridges.find((device) => device.id === nextOrder.fridgeId)?.location} · {nextOrder.slotId}
              </strong>
            </div>
            <button
              className="xc-primary"
              onClick={() => setRequest({
                action: nextOrder.status === 'stored' ? 'collect' : 'store',
                id: nextOrder.id,
              })}
            >
              {nextOrder.status === 'stored' ? '取出食品' : '确认存放'}
            </button>
            <button className="xc-text xc-task-orders" onClick={openCurrentOrders}>
              {otherActiveOrders.length > 0 && `另有 ${otherActiveOrders.length} 笔 · `}
              查看当前订单
            </button>
          </section>
        )}
        {!fridge ? (
          <>
            <h1>校园共享冰箱</h1>
            <StationList
              fridges={state.fridges}
              slots={state.slots}
              filter={filter}
              setFilter={setFilter}
              onSelect={(id) => openSite(id)}
            />
            <details className="xc-disclosure">
              <summary>查看点位图 <ChevronDown size={17} aria-hidden="true" /></summary>
              <CampusMap onSelect={(id) => openSite(id)} />
            </details>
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
        {orderSection}
        <Guide />
      </div>
      <nav className="xc-mobile-nav" aria-label="学生服务">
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
          onClick={openGuide}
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
        <div className="xc-toast ui-enter" role="status">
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
