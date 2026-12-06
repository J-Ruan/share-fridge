import {
  ArrowRight,
  CircleAlert,
  MapPin,
  Snowflake,
  Thermometer,
} from 'lucide-react'
import { analytics } from '../../store'
import type { DemoState, Order } from '../../store'
import { money, Panel, Status, TableScroll, time } from './ui'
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
}: {
  label: string
  value: string | number
  unit?: string
}) {
  return (
    <div className="ad-metric" role="group" aria-label={label}>
      <span>{label}</span>
      <strong>
        {value}
        {unit && <small>{unit}</small>}
      </strong>
    </div>
  )
}

function Utilization({ counts }: { counts: ReturnType<typeof analytics> }) {
  const total = counts.total
  const occupiedEnd = total ? (counts.occupied / total) * 100 : 0
  const reservedEnd =
    occupiedEnd + (total ? (counts.reserved / total) * 100 : 0)
  const maintEnd =
    reservedEnd + (total ? (counts.maintenance / total) * 100 : 0)
  const ring =
    'conic-gradient(#36765a 0 ' +
    occupiedEnd +
    '%, #90a69a ' +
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
            <strong>{counts.utilization}%</strong>
          </div>
        </div>
        <div className="ad-legend">
          {[
            ['使用中', counts.occupied, '#36765a'],
            ['空闲', counts.free, '#dfe9e3'],
            ['预约中', counts.reserved, '#90a69a'],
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
  const orders = [...state.orders]
    .sort((l, r) => r.createdAt - l.createdAt)
    .slice(0, 3)
  const affected = state.fridges.filter((fridge) => fridge.anomaly)
  const orderAlerts = state.orders.filter((order) => order.exception)
  return (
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
        <p className="ad-meta">暂无订单</p>
      )}
    </Panel>
  )
}

export function Business({ state }: { state: DemoState }) {
  const a = analytics(state)
  const demandTotal = a.demand.reduce((sum, row) => sum + row.value, 0)
  return (
    <>
      <div className="ad-metrics">
        <Metric
          label="本月模拟收入"
          value={'¥' + money(a.monthRevenue)}
        />
        <Metric
          label="累计模拟营业额"
          value={'¥' + money(a.revenue)}
        />
        <Metric
          label="当前模拟订单数"
          value={a.activeOrders}
          unit="笔"
        />
      </div>
      <div className="ad-split">
        <Panel title="每日模拟订单趋势">
          <DailyChart data={a.daily} />
        </Panel>
        <Utilization counts={a} />
      </div>
      <div className="ad-split">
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
        <Panel title="各点位使用情况" className="ad-report-wide">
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
