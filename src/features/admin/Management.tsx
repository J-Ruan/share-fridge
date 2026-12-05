import { useState } from 'react'
import type { ReactNode } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  MapPin,
  Refrigerator,
  Snowflake,
  Thermometer,
  Wrench,
} from 'lucide-react'
import {
  actions,
  CAMPUS_DEMO_LABEL,
  orderLabels,
  slotCounts,
  statusLabels,
  temperatureTargets,
  temperatures,
  typeLabels,
} from '../../store'
import type { DemoState, Order, Slot } from '../../store'
import { Empty, Modal, money, Panel, Status, TableScroll, time } from './ui'
import type { Confirm } from './ui'
import TemperatureTrend from './TemperatureTrend'

function Filter({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: [string, string][]
  onChange: (value: string) => void
}) {
  return (
    <label className="ad-filter">
      <span>{label}</span>
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">全部</option>
        {options.map(([id, name]) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>
    </label>
  )
}
const fridgeOptions = (state: DemoState): [string, string][] =>
  state.fridges.map((f) => [f.id, f.id + ' · ' + f.location])
const number = (n: number) => String(n).padStart(2, '0')

function Pagination({
  total,
  page,
  size,
  change,
}: {
  total: number
  page: number
  size: number
  change: (index: number) => void
}) {
  const pages = Math.max(1, Math.ceil(total / size))
  return (
    <div className="ad-pagination">
      <span>共 {total} 条记录</span>
      <div>
        <button
          className="ad-icon-btn"
          aria-label="上一页"
          disabled={page <= 1}
          onClick={() => change(page - 1)}
        >
          <ChevronLeft size={16} />
        </button>
        <span>
          {page} / {pages}
        </span>
        <button
          className="ad-icon-btn"
          aria-label="下一页"
          disabled={page >= pages}
          onClick={() => change(page + 1)}
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  )
}

export function Devices({
  state,
  confirm,
  showSlots,
}: {
  state: DemoState
  confirm: Confirm
  showSlots: (id: string) => void
}) {
  return (
    <div className="ad-device-list">
      {state.fridges.map((f) => {
        const slots = state.slots.filter((s) => s.fridgeId === f.id)
        const counts = slotCounts(slots)
        const readings = temperatures(f)
        const current = readings[readings.length - 1]
        const action = f.maintenance ? '结束设备维护' : '模拟设备维护'
        return (
          <Panel
            title={f.location}
            key={f.id}
            className="ad-device"
            aside={
              <span
                className={
                  'ad-live ' + (f.maintenance || f.anomaly ? 'warn' : '')
                }
              >
                {f.maintenance ? '维护中' : f.anomaly ? '模拟温度异常' : '正常运行'}
              </span>
            }
          >
            <div className="ad-device-info">
              <span className="ad-station-icon">
                <Refrigerator size={24} />
              </span>
              <div>
                <strong>共享冰箱 {f.id}</strong>
                <small>
                  <MapPin size={12} />
                  {CAMPUS_DEMO_LABEL}
                </small>
              </div>
            </div>
            <div className="ad-temp-pair">
              <div>
                <span>
                  <Thermometer size={15} /> 冷藏模拟温度
                </span>
                <strong>{current.chilled}℃</strong>
              </div>
              <div>
                <span>
                  <Snowflake size={15} /> 冷冻模拟温度
                </span>
                <strong>{current.frozen}℃</strong>
              </div>
            </div>
            <div className="ad-locker-mini" role="group" aria-label={f.id + ' 储物格状态图'}>
              {slots.map((s) => (
                <span
                  className={'ad-cell-' + s.status}
                  title={
                    s.id +
                    ' · ' +
                    typeLabels[s.type] +
                    ' · ' +
                    statusLabels[s.status]
                  }
                  key={s.id}
                >
                  {number(s.number)}
                </span>
              ))}
            </div>
            <div className="ad-device-counts">
              {(['free', 'reserved', 'occupied', 'maintenance'] as const).map(
                (status) => (
                  <div key={status}>
                    <Status status={status} />
                    <b>{counts[status]}</b>
                  </div>
                ),
              )}
            </div>
            <div className="ad-row-actions">
              <button className="ad-btn" onClick={() => showSlots(f.id)}>
                查看储物格
              </button>
              <button
                className="ad-btn soft"
                onClick={() =>
                  confirm({
                    title: action,
                    description: f.maintenance
                      ? '恢复设备 ' +
                        f.id +
                        ' 的预约服务，独立维护的储物格将继续保留维护状态。'
                      : '将设备 ' +
                        f.id +
                        ' 暂停预约，已有订单仍可在学生端办理取出。',
                    label: f.maintenance ? '确认恢复' : '确认维护',
                    perform: () =>
                      actions.setDeviceMaintenance(f.id, !f.maintenance),
                    success: '设备状态已更新',
                  })
                }
              >
                <Wrench size={13} />
                {action}
              </button>
            </div>
          </Panel>
        )
      })}
    </div>
  )
}

export function Slots({
  state,
  confirm,
  device,
  selectDevice,
  openOrder,
}: {
  state: DemoState
  confirm: Confirm
  device: string
  selectDevice: (id: string) => void
  openOrder: (id: string) => void
}) {
  const [type, setType] = useState('')
  const [status, setStatus] = useState('')
  const [p, setPage] = useState(1)
  const [slotId, setSlotId] = useState<string | null>(null)
  const detail = state.slots.find((slot) => slot.id === slotId)
  const focusedDevice = state.fridges.find((fridge) => fridge.id === device)
  const selected = state.slots.filter(
    (s) =>
      (!device || s.fridgeId === device) &&
      (!type || s.type === type) &&
      (!status || s.status === status),
  )
  const size = 20,
    page = Math.min(p, Math.max(1, Math.ceil(selected.length / size)))

  function slotStatus(slot: Slot) {
    const fridge = state.fridges.find((item) => item.id === slot.fridgeId)
    return fridge?.anomaly && slot.status === 'free' ? (
      <span className="ad-live warn">暂停预约</span>
    ) : (
      <Status status={slot.status} />
    )
  }

  function slotAction(slot: Slot) {
    const fridge = state.fridges.find((item) => item.id === slot.fridgeId)
    if (slot.orderId) return <span className="ad-muted">订单占用</span>
    if (fridge?.maintenance) return <span className="ad-muted">整机维护中</span>
    const releasing = slot.status === 'maintenance'
    return (
      <button
        className="ad-link"
        onClick={() => {
          setSlotId(null)
          confirm({
            title: (releasing ? '结束' : '设置') + '储物格维护',
            description: releasing
              ? `结束 ${slot.id} 的独立维护。设备仍可能因温度异常暂停预约。`
              : `暂停 ${slot.id} 的预约服务，直到结束维护。`,
            label: releasing ? '确认恢复' : '确认维护',
            perform: () => actions.setSlotMaintenance(slot.id, !releasing),
            success: '储物格状态已更新',
          })
        }}
      >
        {releasing ? '结束维护' : '设为维护'}
      </button>
    )
  }

  return (
    <Panel
      title="储物格清单"
      aside={<span className="ad-meta">共 {state.slots.length} 格</span>}
    >
      <div className="ad-filters">
        <Filter
          label="冰箱编号"
          value={device}
          options={fridgeOptions(state)}
          onChange={(v) => {
            selectDevice(v)
            setPage(1)
          }}
        />
        <Filter
          label="存储类型"
          value={type}
          options={Object.entries(typeLabels)}
          onChange={(v) => {
            setType(v)
            setPage(1)
          }}
        />
        <Filter
          label="储物格状态"
          value={status}
          options={Object.entries(statusLabels)}
          onChange={(v) => {
            setStatus(v)
            setPage(1)
          }}
        />
      </div>
      {focusedDevice?.anomaly && (
        <p className="ad-alert ad-alert-with-copy">
          <CircleAlert size={16} aria-hidden="true" />
          <span>双温区因模拟温度异常暂停新预约，已存放订单仍可取件。</span>
        </p>
      )}
      {selected.length ? (
        <TableScroll label="储物格清单">
          <table className="ad-compact-table">
            <thead>
              <tr>
                <th>储物格编号</th>
                <th className="ad-wide-cell">存储类型</th>
                <th>当前状态</th>
                <th className="ad-wide-cell">关联订单</th>
                <th className="ad-wide-cell">预计结束</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {selected.slice((page - 1) * size, page * size).map((s) => (
                  <tr key={s.id}>
                    <td className="ad-code">{s.id}</td>
                    <td className="ad-wide-cell">{typeLabels[s.type]}</td>
                    <td>{slotStatus(s)}</td>
                    <td className="ad-wide-cell">
                      {s.orderId ? (
                        <button
                          className="ad-link"
                          onClick={() => openOrder(s.orderId!)}
                        >
                          {s.orderId}
                        </button>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="ad-wide-cell">{s.endsAt ? time(s.endsAt) : '—'}</td>
                    <td>
                      <div className="ad-slot-wide-action">{slotAction(s)}</div>
                      <button
                        className="ad-link ad-slot-compact-action"
                        aria-label={`查看 ${s.id} 格口详情`}
                        onClick={() => setSlotId(s.id)}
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
          title="没有符合条件的储物格"
          detail="调整筛选条件即可查看更多储物格。"
        />
      )}
      <Pagination
        total={selected.length}
        page={page}
        size={size}
        change={setPage}
      />
      {detail && (
        <Modal title={`${detail.id} 格口详情`} onClose={() => setSlotId(null)}>
          <dl className="ad-detail">
            <div>
              <dt>存储类型</dt>
              <dd>{typeLabels[detail.type]}</dd>
            </div>
            <div>
              <dt>当前状态</dt>
              <dd>{slotStatus(detail)}</dd>
            </div>
            <div>
              <dt>预计结束</dt>
              <dd>{detail.endsAt ? time(detail.endsAt) : '—'}</dd>
            </div>
          </dl>
          <div className="ad-modal-actions">
            {detail.orderId ? (
              <button
                className="ad-btn primary"
                onClick={() => {
                  setSlotId(null)
                  openOrder(detail.orderId!)
                }}
              >
                查看关联订单
              </button>
            ) : slotAction(detail)}
          </div>
        </Modal>
      )}
    </Panel>
  )
}

export function Orders({
  state,
  device,
  selectDevice,
  openOrder,
}: {
  state: DemoState
  device: string
  selectDevice: (id: string) => void
  openOrder: (id: string) => void
}) {
  const [status, setStatus] = useState('')
  const [p, setPage] = useState(1)
  const selected = state.orders
    .filter(
      (o) =>
        (!device || o.fridgeId === device) && (!status || o.status === status),
    )
    .sort((a, b) => b.createdAt - a.createdAt)
  const size = 12,
    page = Math.min(p, Math.max(1, Math.ceil(selected.length / size)))
  return (
    <Panel
      title="模拟订单清单"
      aside={<span className="ad-meta">共 {state.orders.length} 笔</span>}
    >
      <div className="ad-filters">
        <Filter
          label="订单状态"
          value={status}
          options={Object.entries(orderLabels)}
          onChange={(v) => {
            setStatus(v)
            setPage(1)
          }}
        />
        <Filter
          label="冰箱编号"
          value={device}
          options={fridgeOptions(state)}
          onChange={(v) => {
            selectDevice(v)
            setPage(1)
          }}
        />
      </div>
      {selected.length ? (
        <TableScroll label="模拟订单清单">
          <table className="ad-compact-table">
            <thead>
              <tr>
                <th className="ad-wide-cell">订单编号</th>
                <th>储物格</th>
                <th className="ad-wide-cell">预计金额</th>
                <th className="ad-wide-cell">预约时间</th>
                <th>订单状态</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {selected.slice((page - 1) * size, page * size).map((o) => (
                <tr key={o.id}>
                  <td className="ad-code ad-wide-cell">
                    {o.id}
                    {o.exception && <span className="ad-exception">异常</span>}
                  </td>
                  <td>{o.slotId}</td>
                  <td className="ad-wide-cell">¥{money(o.amount)}</td>
                  <td className="ad-wide-cell">{time(o.createdAt)}</td>
                  <td>
                    <Status status={o.status} />
                    {o.exception && <span className="ad-exception ad-mobile-exception">异常</span>}
                  </td>
                  <td>
                    <button className="ad-link" onClick={() => openOrder(o.id)}>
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
          detail="调整筛选条件，或前往学生端创建模拟预约。"
        />
      )}
      <Pagination
        total={selected.length}
        page={page}
        size={size}
        change={setPage}
      />
    </Panel>
  )
}

export function OrderDetail({
  order: o,
  close,
  resolve,
}: {
  order: Order
  close: () => void
  resolve: () => void
}) {
  const fields: [string, ReactNode][] = [
    ['订单状态', <Status status={o.status} />],
    ['冰箱 / 储物格', o.fridgeId + ' / ' + o.slotId],
    ['存储类型', typeLabels[o.type]],
    ['预约时间', time(o.createdAt)],
    ['预计结束', time(o.endsAt)],
    ['存放时长', o.hours + ' 小时'],
    ['订单金额', '¥' + money(o.amount)],
  ]
  if (o.storedAt) fields.push(['确认存放', time(o.storedAt)])
  if (o.completedAt) fields.push(['完成时间', time(o.completedAt)])
  return (
    <Modal title="模拟订单详情" onClose={close}>
      <strong className="ad-detail-id">{o.id}</strong>
      <dl className="ad-detail">
        {fields.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {o.exception && (
        <div className="ad-alert">
          <CircleAlert size={17} />
          <span>{o.exception}</span>
          <button className="ad-link" onClick={resolve}>
            处理异常
          </button>
        </div>
      )}
      <div className="ad-modal-actions">
        <button className="ad-btn primary" onClick={close}>
          完成
        </button>
      </div>
    </Modal>
  )
}

export function Temperature({
  state,
  device,
  selectDevice,
  confirm,
  showSlots,
}: {
  state: DemoState
  device: string
  selectDevice: (id: string) => void
  confirm: Confirm
  showSlots: (id: string) => void
}) {
  const fridges = state.fridges.filter((fridge) => !device || fridge.id === device)
  const now = Date.now()
  return (
    <>
      <p className="ad-note">
        <Thermometer size={16} />
        模拟温度由演示模型生成。设备设计目标：冷藏 {
          temperatureTargets.chilled
        }℃，冷冻 {temperatureTargets.frozen}℃。
      </p>
      <div className="ad-filters">
        <Filter
          label="冰箱编号"
          value={device}
          options={fridgeOptions(state)}
          onChange={selectDevice}
        />
      </div>
      <div className="ad-temp-list">
        {fridges.map((f) => {
          const values = temperatures(f, now)
          const latest = values[values.length - 1]
          return (
            <Panel
              key={f.id}
              title={f.location + ' · ' + f.id}
              className="ad-temperature"
              aside={
                <span className={'ad-live ' + (f.anomaly ? 'warn' : '')}>
                  {f.anomaly ? '模拟温度异常' : '模拟温度正常'}
                </span>
              }
            >
              <div className="ad-temp-pair ad-temp-pair-trend">
                <div>
                  <span>
                    <Thermometer size={15} /> 冷藏模拟温度
                  </span>
                  <strong className="ad-value" key={latest.chilled}>
                    {latest.chilled}℃
                  </strong>
                  <TemperatureTrend
                    readings={values}
                    type="chilled"
                    anomaly={f.anomaly}
                    anomalyStartedAt={f.anomalyStartedAt}
                  />
                </div>
                <div>
                  <span>
                    <Snowflake size={15} /> 冷冻模拟温度
                  </span>
                  <strong className="ad-value" key={latest.frozen}>
                    {latest.frozen}℃
                  </strong>
                  <TemperatureTrend
                    readings={values}
                    type="frozen"
                    anomaly={f.anomaly}
                    anomalyStartedAt={f.anomalyStartedAt}
                  />
                </div>
              </div>
              {f.anomaly && (
                <p className="ad-alert ad-alert-with-copy">
                  <CircleAlert size={16} aria-hidden="true" />
                  <span>双温区因模拟温度异常暂停新预约，已存放订单仍可取件。</span>
                </p>
              )}
              <div className="ad-row-actions">
                <button className="ad-btn" onClick={() => showSlots(f.id)}>
                  {f.anomaly ? '查看受影响格口' : '查看格口'}
                </button>
                <button
                  className={`ad-btn ${f.anomaly ? 'primary' : 'soft'}`}
                  onClick={() =>
                    confirm({
                      title: f.anomaly ? '复检并恢复预约' : '模拟温度异常并暂停预约',
                      description: f.anomaly
                        ? `确认 ${f.id} 双温区的模拟读数已复检，可以解除温度暂停。独立格口与整机维护状态继续保留。`
                        : `将 ${f.id} 标为模拟温度异常并暂停两个温区的新预约。已存放订单仍可取件。`,
                      label: f.anomaly ? '确认复检恢复' : '确认模拟暂停',
                      perform: () =>
                        actions.setAnomaly(
                          f.id,
                          !f.anomaly,
                          f.anomaly ? { startedAt: f.anomalyStartedAt } : undefined,
                        ),
                      success: f.anomaly ? '已解除温度暂停' : '已暂停两个温区的新预约',
                    })
                  }
                >
                  {f.anomaly ? '复检并恢复' : '模拟异常并暂停'}
                </button>
              </div>
            </Panel>
          )
        })}
      </div>
    </>
  )
}
