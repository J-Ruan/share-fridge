import { useEffect, useRef, useState } from 'react'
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
  MapPin,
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
    detail: '查看各点位的当前模拟温度。',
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
  const [view, setView] = useState<View>('overview')
  const [initialDevice, setInitialDevice] = useState('')
  const [orderId, setOrderId] = useState<string | null>(null)
  const [confirmation, setConfirmation] = useState<ConfirmAction | null>(null)
  const [busy, setBusy] = useState(false)
  const lock = useRef(false)
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')
  const current = sections.find((s) => s.id === view)!
  const order = state.orders.find((o) => o.id === orderId)
  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 4200)
    return () => window.clearTimeout(timer)
  }, [toast])
  function navigate(next: View, filter = '') {
    setInitialDevice(filter)
    setOrderId(null)
    setView(next)
    if (window.scrollY > 80) window.scrollTo({ top: 0, behavior: 'instant' })
  }
  function confirm(action: ConfirmAction) {
    setError('')
    setConfirmation(action)
  }
  async function run() {
    if (!confirmation || lock.current) return
    lock.current = true
    setBusy(true)
    try {
      await confirmation.perform()
      setConfirmation(null)
      setToast(confirmation.success)
    } catch (err) {
      setError(err instanceof Error ? err.message : '操作失败，请稍后重试')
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
          <div className="ad-mobile-campus">
            <MapPin size={13} />
            {CAMPUS_DEMO_LABEL}
          </div>
          <div key={view} className="ad-content ui-enter">
            {view === 'overview' && (
              <Overview
                state={state}
                navigate={navigate}
                openOrder={setOrderId}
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
                initialDevice={initialDevice}
                confirm={confirm}
                openOrder={setOrderId}
              />
            )}
            {view === 'orders' && (
              <Orders state={state} openOrder={setOrderId} />
            )}
            {view === 'temperature' && (
              <Temperature state={state} confirm={confirm} />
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
          close={() => setOrderId(null)}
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
          title={confirmation.title}
          onClose={() => setConfirmation(null)}
          busy={busy}
        >
          <p>{confirmation.description}</p>
          {error && (
            <div className="ad-alert" role="alert">
              {error}
            </div>
          )}
          <div className="ad-modal-actions">
            <button
              className="ad-btn"
              disabled={busy}
              onClick={() => setConfirmation(null)}
            >
              取消
            </button>
            <button
              className={
                'ad-btn ' + (confirmation.danger ? 'danger-solid' : 'primary')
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
                confirmation.label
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
