import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import {
  Activity,
  BookOpenCheck,
  Building2,
  ChartNoAxesCombined,
  CheckCircle2,
  ClipboardList,
  Database,
  FlaskConical,
  Grid2X2,
  LayoutDashboard,
  LoaderCircle,
  PanelLeft,
  Refrigerator,
  Settings2,
  X,
} from 'lucide-react'
import { actions, CAMPUS_DEMO_LABEL, useFridgeStore } from '../store'
import { Business, Overview } from '../features/admin/Reports'
import {
  Devices,
  OrderDetail,
  Orders,
  Slots,
  Temperature,
} from '../features/admin/Management'
import { Controls } from '../features/admin/Controls'
import { Modal } from '../features/admin/ui'
import type { ConfirmAction, View } from '../features/admin/ui'
import '../features/admin/admin.css'

const sections = [
  {
    id: 'overview',
    label: '运营总览',
    icon: LayoutDashboard,
    detail: '掌握校园设备、储物格与订单的最新动态。',
  },
  {
    id: 'devices',
    label: '设备管理',
    icon: Refrigerator,
    detail: '查看各点位的设备状态，管理模拟维护。',
  },
  {
    id: 'slots',
    label: '储物格管理',
    icon: Grid2X2,
    detail: '按设备、类型和状态查找储物格，查看预约与维护情况。',
  },
  {
    id: 'orders',
    label: '订单管理',
    icon: ClipboardList,
    detail: '查看校园全部模拟订单，核对费用与异常记录。',
  },
  {
    id: 'temperature',
    label: '温度监控',
    icon: Activity,
    detail: '核对模拟温度趋势，处理异常和预约暂停。',
  },
  {
    id: 'analytics',
    label: '经营数据',
    icon: ChartNoAxesCombined,
    detail: '查看模拟收入、订单量和存储需求。',
  },
  {
    id: 'controls',
    label: '演示控制',
    icon: Settings2,
    detail: '备份、恢复与管理当前浏览器内的演示数据。',
  },
] as const

export default function Admin() {
  const state = useFridgeStore()
  const { key: locationKey, state: locationState } = useLocation()
  const moveInHistory = useNavigate()
  const [params, setParams] = useSearchParams()
  const requestedView = params.get('view')
  const requestedDevice = params.get('device')
  const current = sections.find((section) => section.id === requestedView) ?? sections[0]
  const view = current.id
  const device = state.fridges.find((fridge) => fridge.id === requestedDevice)?.id ?? ''
  const orderId = params.get('order')
  const order = state.orders.find((candidate) => candidate.id === orderId)
  const [pending, setPending] = useState<{
    action: ConfirmAction
    locationKey: string
    error: string
  } | null>(null)
  const confirmation = pending?.locationKey === locationKey ? pending : null
  const [busy, setBusy] = useState(false)
  const lock = useRef(false)
  const [toast, setToast] = useState('')
  useEffect(() => {
    setPending((current) => (current?.locationKey === locationKey ? current : null))
  }, [locationKey])
  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 4200)
    return () => window.clearTimeout(timer)
  }, [toast])
  function navigate(next: View, filter = '') {
    const nextParams = new URLSearchParams()
    if (next !== 'overview') nextParams.set('view', next)
    if (filter) nextParams.set('device', filter)
    setParams(nextParams)
    if (window.scrollY > 80) window.scrollTo({ top: 0, behavior: 'instant' })
  }
  function selectDevice(id: string) {
    const nextParams = new URLSearchParams(params)
    if (id) nextParams.set('device', id)
    else nextParams.delete('device')
    setParams(nextParams)
  }
  function openOrder(id: string | null) {
    const nextParams = new URLSearchParams(params)
    if (id) {
      nextParams.set('order', id)
      setParams(nextParams, { state: { openedAdminOrder: id } })
    } else if (orderId && locationState?.openedAdminOrder === orderId) {
      moveInHistory(-1)
    } else {
      nextParams.delete('order')
      setParams(nextParams, { replace: true })
    }
  }
  function confirm(action: ConfirmAction) {
    setPending({ action, locationKey, error: '' })
  }
  async function run() {
    if (!confirmation || lock.current) return
    lock.current = true
    setBusy(true)
    try {
      await confirmation.action.perform()
      setPending((current) => (current === confirmation ? null : current))
      setToast(confirmation.action.success)
    } catch (err) {
      const error = err instanceof Error ? err.message : '操作失败，请稍后重试'
      setPending((current) => (current === confirmation ? { ...confirmation, error } : current))
    } finally {
      lock.current = false
      setBusy(false)
    }
  }
  return (
    <div className="ad-app">
      <div className="ad-shell">
        <aside className="ad-sidebar ui-glass">
          <div className="ad-workspace">
            <span className="ad-workspace-icon">
              <PanelLeft size={20} />
            </span>
            <div>
              <strong>运营工作台</strong>
              <span>鲜存站管理后台</span>
            </div>
          </div>
          <nav aria-label="后台导航">
            {sections.map((item) => (
              <button
                key={item.id}
                type="button"
                className={
                  (view === item.id ? 'active ' : '') +
                  (item.id === 'controls' ? 'ad-last-nav' : '')
                }
                aria-current={view === item.id ? 'page' : undefined}
                onClick={() => navigate(item.id)}
              >
                <item.icon size={18} strokeWidth={1.7} />
                {item.label}
              </button>
            ))}
          </nav>
          <div className="ad-side-bottom">
            <div>
              <Building2 size={16} />
              <strong>{CAMPUS_DEMO_LABEL}</strong>
            </div>
            <span>演示环境</span>
          </div>
        </aside>
        <main className="ad-main">
          <div className="ad-toolbar ui-glass">
            <div className="ad-crumb">
              <BookOpenCheck size={15} />
              <span>运营工作台</span>
              <span aria-hidden="true">/</span>
              <strong>{current.label}</strong>
            </div>
            <select
              className="ad-mobile-switcher"
              aria-label="切换后台模块"
              value={view}
              onChange={(event) => navigate(event.target.value as View)}
            >
              {sections.map((section) => (
                <option key={section.id} value={section.id}>
                  {section.label}
                </option>
              ))}
            </select>
            <span className="ad-simulation">
              <FlaskConical size={14} />
              模拟数据
            </span>
          </div>
          <div className="ad-page-title">
            <div>
              <h1>{current.label}</h1>
              <p>{current.detail}</p>
            </div>
          </div>
          <div key={view} className="ad-content ui-enter">
            {orderId && !order && (
              <div className="ad-note" role="status">
                当前浏览器找不到这条模拟订单。
                <button className="ad-link" onClick={() => openOrder(null)}>
                  关闭提示
                </button>
              </div>
            )}
            {view === 'overview' && (
              <Overview
                state={state}
                navigate={navigate}
                openOrder={openOrder}
              />
            )}
            {view === 'devices' && (
              <Devices
                state={state}
                confirm={confirm}
                showSlots={(id) => navigate('slots', id)}
              />
            )}
            {view === 'slots' && (
              <Slots
                state={state}
                device={device}
                selectDevice={selectDevice}
                confirm={confirm}
                openOrder={openOrder}
              />
            )}
            {view === 'orders' && (
              <Orders
                state={state}
                device={device}
                selectDevice={selectDevice}
                openOrder={openOrder}
              />
            )}
            {view === 'temperature' && (
              <Temperature
                state={state}
                device={device}
                selectDevice={selectDevice}
                confirm={confirm}
                showSlots={(id) => navigate('slots', id)}
              />
            )}
            {view === 'analytics' && <Business state={state} />}
            {view === 'controls' && (
              <Controls state={state} confirm={confirm} notify={setToast} />
            )}
          </div>
          <div className="ad-source">
            <Database size={13} />
            模拟业务数据保存在当前浏览器，并与学生端同步。
          </div>
        </main>
      </div>
      {order && !confirmation && (
        <OrderDetail
          order={order}
          close={() => openOrder(null)}
          resolve={() =>
            confirm({
              title: '处理异常订单',
              description: order.exception + '。确认已在本次演示中完成核查？',
              label: '确认已处理',
              perform: () => actions.resolveException(order.id),
              success: '订单异常已处理',
            })
          }
        />
      )}
      {confirmation && (
        <Modal
          title={confirmation.action.title}
          onClose={() => setPending(null)}
          busy={busy}
        >
          <p>{confirmation.action.description}</p>
          {confirmation.error && (
            <div className="ad-alert" role="alert">
              {confirmation.error}
            </div>
          )}
          <div className="ad-modal-actions">
            <button
              className="ad-btn"
              disabled={busy}
              onClick={() => setPending(null)}
            >
              取消
            </button>
            <button
              className={
                'ad-btn ' + (confirmation.action.danger ? 'danger-solid' : 'primary')
              }
              disabled={busy}
              onClick={run}
            >
              {busy ? (
                <>
                  <LoaderCircle className="ad-spin" size={15} />
                  处理中
                </>
              ) : (
                confirmation.action.label
              )}
            </button>
          </div>
        </Modal>
      )}
      {toast && (
        <div className="ad-toast ui-glass ui-enter" role="status">
          <CheckCircle2 size={17} />
          {toast}
          <button
            className="ad-icon-btn"
            aria-label="关闭通知"
            onClick={() => setToast('')}
          >
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  )
}
