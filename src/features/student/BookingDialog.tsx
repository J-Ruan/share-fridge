import { useRef, useState } from 'react'
import {
  Check,
  LoaderCircle,
  Minus,
  Plus,
  Snowflake,
  Thermometer,
} from 'lucide-react'
import { actions, price, typeLabels } from '../../store'
import type { DemoState, StorageType } from '../../store/types'
import {
  actionTitles,
  money,
  OrderFacts,
  timeLabel,
  type OrderAction,
} from './Orders'
import StudentDialog from './StudentDialog'

export type DialogRequest = { action: 'reserve' | OrderAction; id: string }
const confirmations = {
  store: '确认存放',
  extend: '确认延长',
  collect: '确认取出',
  cancel: '确认取消',
}
const messages = {
  reserve: '预约成功，请在存放食品后确认存放。',
  store: '已确认存放，储物格正在使用中。',
  extend: '已延长存放时间。',
  collect: '取出成功，订单已完成。',
  cancel: '预约已取消。',
}

export default function BookingDialog({
  request,
  state,
  onClose,
  onSuccess,
}: {
  request: DialogRequest
  state: DemoState
  onClose: () => void
  onSuccess: (message: string) => void
}) {
  const { action, id } = request
  const [slotId, setSlotId] = useState(id)
  const [hoursInput, setHoursInput] = useState(action === 'extend' ? '1' : '2')
  const [busy, setBusy] = useState(false)
  const lock = useRef(false)
  const [error, setError] = useState('')
  const order =
    action === 'reserve' ? null : state.orders.find((o) => o.id === id)
  const slot = state.slots.find((s) => s.id === (order?.slotId ?? slotId))
  const fridge = state.fridges.find((f) => f.id === slot?.fridgeId)
  const limit = action === 'extend' && order ? 24 - order.hours : 24
  const hours = Number(hoursInput)
  const valid = Number.isInteger(hours) && hours > 0 && hours <= limit
  const unavailable =
    action === 'reserve' && (slot?.status !== 'free' || fridge?.maintenance)
  const statusChanged =
    !!order &&
    (action === 'store' || action === 'cancel'
      ? order.status !== 'pending'
      : (action === 'collect' || action === 'extend') &&
        order.status !== 'stored')
  function pickType(type: StorageType) {
    const next = state.slots.find(
      (s) =>
        s.fridgeId === fridge?.id && s.type === type && s.status === 'free',
    )
    if (next && type !== slot?.type) {
      setSlotId(next.id)
      setError('')
    }
  }
  async function confirm() {
    if (lock.current || action === 'details' || !slot) return
    lock.current = true
    setBusy(true)
    setError('')
    try {
      if (action === 'reserve') await actions.reserve(slot.id, hours)
      else if (action === 'extend') await actions.extend(id, hours)
      else await actions[action](id)
      onSuccess(messages[action])
    } catch (e) {
      setError(e instanceof Error ? e.message : '操作未能完成，请重试。')
    } finally {
      lock.current = false
      setBusy(false)
    }
  }
  const isDuration = action === 'reserve' || action === 'extend'
  const contentMissing = !slot || !fridge || (action !== 'reserve' && !order)
  return (
    <StudentDialog
      title={action === 'reserve' ? '预约储物格' : actionTitles[action]}
      onClose={onClose}
      busy={busy}
    >
      {contentMissing ? (
        <p role="alert" className="xc-warning">
          此记录已更新或清除，请返回查看最新数据。
        </p>
      ) : (
        <>
          <div className="xc-dialog-location">
            <span className={'xc-site-icon ' + slot.type}>
              {slot.type === 'chilled' ? (
                <Thermometer size={23} />
              ) : (
                <Snowflake size={23} />
              )}
            </span>
            <div>
              <strong>{fridge.location}</strong>
              <p>
                {slot.id} · {typeLabels[slot.type]}格
              </p>
            </div>
            <span className="xc-simulation">模拟订单</span>
          </div>
          {action === 'details' && order && <OrderFacts order={order} />}
          {action === 'reserve' && (
            <fieldset className="xc-fieldset">
              <legend>存放类型</legend>
              <div className="xc-type-choices">
                {(['chilled', 'frozen'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    className={t}
                    aria-pressed={t === slot.type}
                    disabled={
                      busy ||
                      !state.slots.some(
                        (s) =>
                          s.fridgeId === fridge.id &&
                          s.type === t &&
                          s.status === 'free',
                      )
                    }
                    onClick={() => pickType(t)}
                  >
                    {t === 'chilled' ? (
                      <Thermometer size={16} />
                    ) : (
                      <Snowflake size={16} />
                    )}{' '}
                    {typeLabels[t]} {t === slot.type && <Check size={14} />}
                  </button>
                ))}
              </div>
              <small>切换温区时，将选择该温区的首个空闲格。</small>
            </fieldset>
          )}
          {isDuration && (
            <div className="xc-duration">
              <label htmlFor="xc-hours">
                {action === 'reserve' ? '预计存放时长' : '延长时长'}
              </label>
              <div className="xc-duration-row">
                <span id="xc-hours-range">
                  {limit > 0 ? '1–' + limit + ' 小时' : '已达 24 小时上限'}
                </span>
                <div className="xc-stepper">
                  <button
                    aria-label="减少一小时"
                    disabled={busy || hours <= 1}
                    onClick={() =>
                      setHoursInput(String(Math.max(1, Math.floor(hours) - 1)))
                    }
                  >
                    <Minus size={15} />
                  </button>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={limit}
                    id="xc-hours"
                    aria-invalid={!valid}
                    aria-describedby={
                      valid ? 'xc-hours-range' : 'xc-hours-range xc-hours-error'
                    }
                    value={hoursInput}
                    disabled={busy}
                    onChange={(e) => setHoursInput(e.target.value)}
                  />
                  <button
                    aria-label="增加一小时"
                    disabled={busy || hours >= limit}
                    onClick={() =>
                      setHoursInput(
                        String(Math.min(limit, Math.floor(hours) + 1)),
                      )
                    }
                  >
                    <Plus size={15} />
                  </button>
                </div>
              </div>
              {!valid && (
                <small className="xc-input-error" id="xc-hours-error">
                  请输入 1 至 {Math.max(1, limit)} 之间的整数小时。
                </small>
              )}
              <div className="xc-estimate">
                <div>
                  <strong>
                    {action === 'reserve' ? '预计费用' : '延长后总费用'}
                  </strong>
                  <small>
                    {typeLabels[slot.type]} {price(slot.type, 1)} 元 / 小时
                  </small>
                </div>
                <b aria-live="polite">
                  {valid
                    ? money(
                        price(
                          slot.type,
                          hours +
                            (action === 'extend' && order ? order.hours : 0),
                        ),
                      )
                    : '—'}
                </b>
              </div>
              {action === 'extend' && order && valid && (
                <p className="xc-hint">
                  新的预计结束时间 {timeLabel(order.endsAt + hours * 3600000)}
                </p>
              )}
            </div>
          )}
          {action === 'store' && (
            <p className="xc-confirm-copy">
              请确认食品已密封并放入 {slot.id}{' '}
              储物格。确认后，订单将变为存放中。
            </p>
          )}
          {action === 'collect' && (
            <p className="xc-confirm-copy">
              请确认已取出全部食品并清洁储物格。取出后，本单将以{' '}
              {order && money(order.amount)} 完成模拟结算。
            </p>
          )}
          {action === 'cancel' && (
            <p className="xc-confirm-copy">
              取消后将释放 {slot.id} 储物格，本次预约不会产生模拟费用。
            </p>
          )}
          {unavailable && (
            <p className="xc-warning" role="alert">
              该储物格当前无法预约，请重新选择。
            </p>
          )}
          {statusChanged && (
            <p className="xc-warning" role="alert">
              此订单的状态已更新，请返回查看订单。
            </p>
          )}
          {error && (
            <p className="xc-warning" role="alert">
              {error}
            </p>
          )}
          {action !== 'details' && (
            <div className="xc-dialog-footer">
              <small>仅用于产品演示，无需支付。</small>
              <button
                className="xc-primary"
                onClick={confirm}
                disabled={
                  busy || unavailable || statusChanged || (isDuration && !valid)
                }
              >
                {busy ? (
                  <>
                    <LoaderCircle size={16} className="xc-spin" /> 处理中
                  </>
                ) : action === 'reserve' ? (
                  '确认预约'
                ) : (
                  confirmations[action]
                )}
              </button>
            </div>
          )}
        </>
      )}
    </StudentDialog>
  )
}
