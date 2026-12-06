import type { ComponentType } from 'react'
import {
  ArrowRight,
  Boxes,
  CircleAlert,
  CircleDollarSign,
  ClipboardList,
  Grid2X2,
  MapPin,
  Refrigerator,
  Snowflake,
  Thermometer,
} from 'lucide-react'
import { analytics, CAMPUS_DEMO_LABEL, slotCounts } from '../../store'
import type { DemoState, Order } from '../../store'
import { Empty, money, Panel, Status, TableScroll, time } from './ui'
import type { View } from './ui'

function DailyChart({ data }: { data: ReturnType<typeof analytics>['daily'] }) {
  const max = Math.max(1, ...data.map((day) => day.orders))
  return (
    <ul className="ad-daily">
      {data.map((day) => (
        <li key={day.label}>
          <div className="ad-daily-column">
            <meter
              className="ad-chart-meter"
              min={0}
              max={max}
              value={day.orders}
              aria-label={day.label + ' 模拟订单量'}
            />
            <div
              className="ad-daily-fill"
              style={{ height: (day.orders / max) * 100 + '%' }}
            >
              <strong>{day.orders} 笔</strong>
              <i aria-hidden="true" />
            </div>
          </div>
          <span>{day.label}</span>
        </li>
      ))}
    </ul>
  )
}

function Metric({
  label,
  value,
  unit,
  icon: Icon,
  featured = false,
}: {
  label: string
  value: string | number
  unit?: string
  icon: ComponentType<{ size?: number }>
  featured?: boolean
}) {
  return (
    <div
      className={'ad-metric' + (featured ? ' featured' : '')}
      role="group"
      aria-label={label}
    >
      <div>
        <span>{label}</span>
        <span className="ad-metric-icon">
          <Icon size={18} />
        </span>
      </div>
      <strong>
        <span className="ad-value" key={value}>
          {value}
        </span>
        {unit && <small>{unit}</small>}
      </strong>
    </div>
  )
}

function Utilization({ state }: { state: DemoState }) {
  const a = analytics(state)
  const counts = slotCounts(state.slots)
  const occupiedEnd = a.total ? (counts.occupied / a.total) * 100 : 0
  const reservedEnd =
    occupiedEnd + (a.total ? (counts.reserved / a.total) * 100 : 0)
  const maintEnd =
    reservedEnd + (a.total ? (counts.maintenance / a.total) * 100 : 0)
  const ring =
    'conic-gradient(#36765a 0 ' +
    occupiedEnd +
    '%, #80a9bf ' +
    occupiedEnd +
    '% ' +
    reservedEnd +
    '%, #ba835d ' +
    reservedEnd +
    '% ' +
    maintEnd +
    '%, #dfe9e3 ' +
    maintEnd +
    '% 100%)'
  return (
    <Panel title="储物格使用率">
      <div className="ad-ring-layout">
        <div className="ad-ring" style={{ background: ring }}>
          <div>
            <strong className="ad-value" key={a.utilization}>
              {a.utilization}%
            </strong>
            <small>平均使用率</small>
          </div>
        </div>
        <div className="ad-legend">
          {[
            ['使用中', counts.occupied, '#36765a'],
            ['空闲', counts.free, '#dfe9e3'],
            ['预约中', counts.reserved, '#80a9bf'],
            ['维护中', counts.maintenance, '#ba835d'],
          ].map(([label, value, color]) => (
            <div key={label}>
              <i style={{ background: String(color) }} />
              {label}
              <strong>{value} 格</strong>
            </div>
          ))}
        </div>
      </div>
    </Panel>
  )
}

export function Overview({
  state,
  navigate,
  openOrder,
}: {
  state: DemoState
  navigate: (v: View, device?: string) => void
  openOrder: (id: string) => void
}) {
  const a = analytics(state)
  const orders = [...state.orders]
    .sort((l, r) => r.createdAt - l.createdAt)
    .slice(0, 5)
  const affected = state.fridges.filter((fridge) => fridge.anomaly)
  const orderAlerts = state.orders.filter((order) => order.exception)
  return (
    <>
      <div className="ad-overview-priority">
        <Panel title="待处理异常" className="ad-priority">
          {affected.length === 0 && orderAlerts.length === 0 ? (
            <p className="ad-meta">暂无待处理异常</p>
          ) : (
            <ul className="ad-priority-list">
              {affected.map((fridge) => (
                <li key={fridge.id}>
                  <CircleAlert size={17} aria-hidden="true" />
                  <div>
                    <strong>{fridge.location} · {fridge.id}</strong>
                    <span>模拟温度异常 · 新预约已暂停</span>
                  </div>
                  <button
                    className="ad-link"
                    onClick={() => navigate('temperature', fridge.id)}
                  >
                    查看温度 <ArrowRight size={14} aria-hidden="true" />
                  </button>
                </li>
              ))}
              {orderAlerts.map((order) => (
                <li key={order.id}>
                  <CircleAlert size={17} aria-hidden="true" />
                  <div>
                    <strong>{order.slotId} · 模拟订单异常</strong>
                    <span>{order.exception}</span>
                  </div>
                  <button className="ad-link" onClick={() => openOrder(order.id)}>
                    查看订单 <ArrowRight size={14} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <RecentOrders
          orders={orders}
          openList={() => navigate('orders')}
          openOrder={openOrder}
        />
      </div>
      <div className="ad-metrics">
        <Metric
          label="累计模拟营业额"
          value={'¥' + money(a.revenue)}
          icon={CircleDollarSign}
          featured
        />
        <Metric
          label="当前模拟订单数"
          value={a.activeOrders}
          unit="笔"
          icon={ClipboardList}
        />
        <Metric
          label="使用中储物格"
          value={a.occupied}
          unit="格"
          icon={Boxes}
        />
        <Metric label="空闲储物格" value={a.free} unit="格" icon={Grid2X2} />
      </div>
      <div className="ad-split">
        <Panel
          title="每日模拟订单趋势"
          aside={<span className="ad-meta">最近 {a.daily.length} 天</span>}
        >
          <DailyChart data={a.daily} />
        </Panel>
        <Utilization state={state} />
      </div>
      <Panel
        title={CAMPUS_DEMO_LABEL}
        aside={
          <button className="ad-link" onClick={() => navigate('devices')}>
            设备管理 <ArrowRight size={14} />
          </button>
        }
      >
        <div className="ad-sites">
          {state.fridges.map((f) => {
            const counts = slotCounts(
              state.slots.filter((s) => s.fridgeId === f.id),
            )
            const used = counts.total ? (counts.occupied / counts.total) * 100 : 0
            return (
              <div className="ad-site" key={f.id}>
                <div className="ad-site-top">
                  <span className="ad-station-icon">
                    <Refrigerator size={22} strokeWidth={1.7} />
                  </span>
                  <strong>
                    {f.location}
                    <small>{f.id}</small>
                  </strong>
                  <span
                    className={
                      'ad-live ' + (f.maintenance || f.anomaly ? 'warn' : '')
                    }
                  >
                    {f.maintenance ? '维护中' : f.anomaly ? '模拟温度异常' : '正常'}
                  </span>
                </div>
                <div className="ad-site-meter">
                  <i style={{ width: used + '%' }} />
                </div>
                <div className="ad-site-foot">
                  <span>使用中 {counts.occupied} 格</span>
                  <span>共 {counts.total} 格</span>
                </div>
              </div>
            )
          })}
        </div>
        <div className="ad-panel-summary">
          <MapPin size={14} />
          冰箱总数 {a.devices} 台<span>·</span>储物格总数{' '}
          {a.total} 格
        </div>
      </Panel>
    </>
  )
}

function RecentOrders({
  orders,
  openList,
  openOrder,
}: {
  orders: Order[]
  openList: () => void
  openOrder: (id: string) => void
}) {
  return (
      <Panel
        title="最近模拟订单"
        aside={
          <button className="ad-link" onClick={openList}>
            全部订单 <ArrowRight size={14} />
          </button>
        }
      >
        {orders.length ? (
          <TableScroll label="最近模拟订单">
            <table className="ad-compact-table">
              <thead>
                <tr>
                  <th className="ad-wide-cell">订单编号</th>
                  <th>储物格</th>
                  <th className="ad-wide-cell">预约时间</th>
                  <th className="ad-wide-cell">金额</th>
                  <th>订单状态</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="ad-code ad-wide-cell">{o.id}</td>
                    <td>{o.slotId}</td>
                    <td className="ad-wide-cell">{time(o.createdAt)}</td>
                    <td className="ad-wide-cell">¥{money(o.amount)}</td>
                    <td>
                      <Status status={o.status} />
                    </td>
                    <td>
                      <button
                        className="ad-link"
                        onClick={() => openOrder(o.id)}
                      >
                        详情
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableScroll>
        ) : (
          <Empty
            title="暂无订单"
            detail="学生端完成预约后，订单将显示在这里。"
          />
        )}
      </Panel>
  )
}

export function Business({ state }: { state: DemoState }) {
  const a = analytics(state)
  const demandTotal = a.demand.reduce((sum, row) => sum + row.value, 0)
  return (
    <>
      <div className="ad-metrics ad-three">
        <Metric
          label="本月模拟收入"
          value={'¥' + money(a.monthRevenue)}
          icon={CircleDollarSign}
          featured
        />
        <Metric
          label="累计模拟营业额"
          value={'¥' + money(a.revenue)}
          icon={CircleDollarSign}
        />
        <Metric
          label="当前模拟订单数"
          value={a.activeOrders}
          unit="笔"
          icon={ClipboardList}
        />
      </div>
      <div className="ad-split">
        <Panel title="每日模拟订单趋势">
          <DailyChart data={a.daily} />
        </Panel>
        <Panel title="冷藏与冷冻需求（模拟订单）">
          <div className="ad-bars">
            {a.demand.map((d, index) => (
              <div key={d.label}>
                <div>
                  <span>
                    {index === 0 ? (
                      <Thermometer size={16} />
                    ) : (
                      <Snowflake size={16} />
                    )}
                    {d.label}
                  </span>
                  <strong>{d.value} 笔</strong>
                </div>
                <meter
                  min={0}
                  max={Math.max(1, demandTotal)}
                  value={d.value}
                  aria-label={d.label + '模拟订单量'}
                />
              </div>
            ))}
          </div>
        </Panel>
      </div>
      <div className="ad-split">
        <Panel title="月度模拟收入">
          <TableScroll label="月度模拟收入">
            <table>
              <thead>
                <tr>
                  <th>月份</th>
                  <th>完成订单收入</th>
                </tr>
              </thead>
              <tbody>
                {a.months.map((month) => (
                  <tr key={month.label}>
                    <td>{month.label}</td>
                    <td>¥{money(month.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableScroll>
        </Panel>
        <Panel title="各点位使用情况">
          <div className="ad-bars">
            {a.sites.map((s) => (
              <div key={s.label}>
                <div>
                  <span>
                    <MapPin size={15} />
                    {s.label}
                  </span>
                  <strong>
                    使用中 {s.occupied} 格 · 空闲 {s.free} 格
                  </strong>
                </div>
                <meter
                  min={0}
                  max={100}
                  value={s.utilization}
                  aria-label={s.label + '使用率'}
                />
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </>
  )
}
