import {
  ArrowRight,
  CalendarClock,
  ClipboardList,
  Clock3,
  Package,
  Snowflake,
  Thermometer,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { orderLabels, typeLabels } from '../../store'
import type { Fridge, Order } from '../../store/types'

export type OrderAction = 'details' | 'store' | 'extend' | 'collect' | 'cancel'
export const actionTitles = {
  details: '订单详情',
  store: '确认存放',
  extend: '延长时间',
  collect: '取出食品',
  cancel: '取消预约',
}
export const money = (n: number) => '¥' + n.toFixed(2)
const clock = new Intl.DateTimeFormat('zh-CN', {
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})
export const timeLabel = (n: number) => clock.format(n)
export function OrderFacts({ order }: { order: Order }) {
  const entries = [
    ['订单编号', order.id],
    ['冰箱编号', order.fridgeId],
    ['储物格', order.slotId],
    ['存放类型', typeLabels[order.type]],
    ['预约时间', timeLabel(order.createdAt)],
    ['预计结束', timeLabel(order.endsAt)],
    ['存放时长', order.hours + ' 小时'],
    ['预计费用', money(order.amount)],
    ['订单状态', orderLabels[order.status]],
  ]
  if (order.storedAt) entries.push(['存放时间', timeLabel(order.storedAt)])
  if (order.completedAt)
    entries.push(['结束时间', timeLabel(order.completedAt)])
  if (order.exception) entries.push(['异常记录', order.exception])
  return (
    <dl className="xc-order-facts">
      {entries.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  )
}
export function Orders({
  fridges,
  orders,
  history,
  setHistory,
  orderHref,
  onAction,
  now,
}: {
  fridges: Fridge[]
  orders: Order[]
  history: boolean
  setHistory: (value: boolean) => void
  orderHref: (id: string) => string
  onAction: (action: Exclude<OrderAction, 'details'>, order: Order) => void
  now: number
}) {
  const active = orders.filter(
    (o) => o.status === 'pending' || o.status === 'stored',
  )
  const past = orders.filter(
    (o) => o.status === 'completed' || o.status === 'cancelled',
  )
  const shown = (history ? past : active)
    .sort((a, b) => history ? b.createdAt - a.createdAt : a.endsAt - b.endsAt)
  return (
    <section
      id="xc-my-orders"
      className="xc-section"
      aria-labelledby="xc-order-heading"
      tabIndex={-1}
    >
      <div className="xc-section-title">
        <div>
          <h2 id="xc-order-heading">我的订单</h2>
          <span className="xc-simulation">模拟订单</span>
        </div>
        <div className="xc-toggle" role="group" aria-label="订单筛选">
          <button aria-pressed={!history} onClick={() => setHistory(false)}>
            当前订单 <b>{active.length}</b>
          </button>
          <button aria-pressed={history} onClick={() => setHistory(true)}>
            历史订单 <b>{past.length}</b>
          </button>
        </div>
      </div>
      {shown.length === 0 ? (
        <div className="xc-empty">
          <span className="xc-order-symbol" aria-hidden="true">
            <ClipboardList size={23} />
          </span>
          <div>
            <strong>{history ? '暂无历史订单' : '暂无进行中的订单'}</strong>
            <p>
              {history
                ? '完成或取消后的订单会保存在这里。'
                : '选择服务点位，开始第一次预约。'}
            </p>
          </div>
        </div>
      ) : (
        <div className="xc-orders">
          {shown.map((order) => (
            <article
              className="xc-order-card"
              key={order.id}
              aria-label={'储物格 ' + order.slotId + ' 订单'}
            >
              <div className="xc-order-main">
                <span className={'xc-order-symbol ' + order.type}>
                  {order.type === 'chilled' ? (
                    <Thermometer size={24} />
                  ) : (
                    <Snowflake size={24} />
                  )}
                </span>
                <div>
                  <h3>
                    {fridges.find((f) => f.id === order.fridgeId)?.location}{' '}
                    <span>·</span> {typeLabels[order.type]}格
                  </h3>
                  <p>
                    {order.slotId} <span> / </span> {order.hours} 小时
                  </p>
                </div>
                <span className={'xc-order-badge ' + order.status}>
                  {orderLabels[order.status]}
                </span>
              </div>
              <div className="xc-order-meta">
                <span>
                  <CalendarClock size={15} /> 预计结束 {timeLabel(order.endsAt)}
                </span>
                <b>{money(order.amount)}</b>
              </div>
              {!history && order.endsAt <= now && (
                <p className="xc-warning">
                  <Clock3 size={15} /> 已到预计结束时间，请及时处理此订单。
                </p>
              )}
              <div className="xc-order-actions">
                <Link className="xc-text" to={orderHref(order.id)} state={{ fromStudentOrders: true }}>
                  订单详情 <ArrowRight size={14} />
                </Link>
                <div>
                  {order.status === 'pending' && (
                    <>
                      <button
                        className="xc-secondary"
                        onClick={() => onAction('cancel', order)}
                      >
                        取消预约
                      </button>
                      <button
                        className="xc-primary"
                        onClick={() => onAction('store', order)}
                      >
                        <Package size={15} /> 确认存放
                      </button>
                    </>
                  )}
                  {order.status === 'stored' && (
                    <>
                      <button
                        className="xc-secondary"
                        disabled={order.hours >= 24}
                        title={
                          order.hours >= 24 ? '已达到 24 小时上限' : undefined
                        }
                        onClick={() => onAction('extend', order)}
                      >
                        延长时间
                      </button>
                      <button
                        className="xc-primary"
                        onClick={() => onAction('collect', order)}
                      >
                        取出食品
                      </button>
                    </>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
