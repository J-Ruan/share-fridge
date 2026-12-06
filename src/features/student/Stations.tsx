import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  CircleCheck,
  Clock3,
  DoorClosed,
  Snowflake,
  Thermometer,
  Wrench,
} from 'lucide-react'
import {
  CAMPUS_DEMO_LABEL,
  reservationBlockReason,
  statusLabels,
  temperatureTargets,
  typeLabels,
} from '../../store'
import type { Fridge, Slot, StorageType } from '../../store/types'

export type TypeFilter = StorageType | 'all'
const types = ['chilled', 'frozen'] as const
const filters: TypeFilter[] = ['all', ...types]
const statuses = ['free', 'reserved', 'occupied', 'maintenance'] as const
const slotIcons = {
  free: CircleCheck,
  reserved: Clock3,
  occupied: DoorClosed,
  maintenance: Wrench,
}

function ZoneFilters({
  filter,
  setFilter,
}: {
  filter: TypeFilter
  setFilter: (value: TypeFilter) => void
}) {
  return (
    <div className="xc-toggle" role="group" aria-label="筛选存放类型">
      {filters.map((type) => (
        <button
          key={type}
          type="button"
          className={type}
          aria-pressed={filter === type}
          onClick={() => setFilter(type)}
        >
          {type === 'all' ? '全部' : typeLabels[type]}
        </button>
      ))}
    </div>
  )
}

export function StationList({
  fridges,
  slots,
  filter,
  setFilter,
  onSelect,
}: {
  fridges: Fridge[]
  slots: Slot[]
  filter: TypeFilter
  setFilter: (value: TypeFilter) => void
  onSelect: (id: string) => void
}) {
  const visibleTypes = filter === 'all' ? types : [filter]
  return (
    <section
      id="xc-station-list"
      className="xc-station-list"
      aria-labelledby="xc-station-heading"
      tabIndex={-1}
    >
      <div className="xc-section-title">
        <h2 id="xc-station-heading">{CAMPUS_DEMO_LABEL}</h2>
        <ZoneFilters filter={filter} setFilter={setFilter} />
      </div>
      <ul className="xc-stations">
        {fridges.map((fridge) => {
          const pauseReason = reservationBlockReason(fridge)
          const availableSlots = slots.filter(
            (slot) => slot.fridgeId === fridge.id && slot.status === 'free',
          )
          return (
            <li key={fridge.id}>
              <button type="button" className="xc-station-row" onClick={() => onSelect(fridge.id)}>
                <span className="xc-station-name">
                  <strong>{fridge.location}</strong>{' '}
                  <span>{fridge.id}</span>
                </span>
                {pauseReason ? (
                  <span className="xc-station-paused">{pauseReason}</span>
                ) : (
                  <span className="xc-station-capacities">
                    {visibleTypes.map((type) => (
                      <span key={type} className={type}>
                        {typeLabels[type]} <b>{availableSlots.filter((slot) => slot.type === type).length}</b> 格可预约
                      </span>
                    ))}
                  </span>
                )}
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export function StationGrid({
  fridge,
  fridges,
  slots,
  filter,
  setFilter,
  onBack,
  onBook,
  onSite,
}: {
  fridge: Fridge
  fridges: Fridge[]
  slots: Slot[]
  filter: TypeFilter
  setFilter: (filter: TypeFilter) => void
  onBack: () => void
  onBook: (slot: Slot) => void
  onSite: (id: string) => void
}) {
  const pauseReason = reservationBlockReason(fridge)
  return (
    <section
      className="xc-grid-section ui-enter"
      aria-labelledby="xc-grid-heading"
    >
      <button onClick={onBack} className="xc-back">
        <ArrowLeft size={16} /> 返回{CAMPUS_DEMO_LABEL}
      </button>
      <div className="xc-detail-heading">
        <div>
          <h1 id="xc-grid-heading">{fridge.location}</h1>
        </div>
        <label className="xc-label-select">
          切换点位
          <span>
            <select value={fridge.id} onChange={(e) => onSite(e.target.value)}>
              {fridges.map(({ id, location }) => (
                <option key={id} value={id}>
                  {location} · {id}
                </option>
              ))}
            </select>
            <ChevronDown size={15} aria-hidden="true" />
          </span>
        </label>
      </div>
      <div className="xc-grid-board">
        <div className="xc-grid-tools">
          <ZoneFilters filter={filter} setFilter={setFilter} />
          <div className="xc-legend">
            {statuses.map((s) => (
              <span key={s}>
                <i className={'xc-dot ' + s} />
                {statusLabels[s]}
              </span>
            ))}
          </div>
        </div>
        {pauseReason && (
          <p className="xc-warning" role="status">
            {pauseReason}已有存放订单仍可取件。
          </p>
        )}
        {types
          .filter((t) => filter === 'all' || t === filter)
          .map((t) => {
            const group = slots.filter(
              (slot) => slot.fridgeId === fridge.id && slot.type === t,
            )
            return (
              <div className={'xc-slot-group ' + t} key={t}>
                <div className="xc-slot-heading">
                  <span className="xc-zone-icon">
                    {t === 'chilled' ? (
                      <Thermometer size={19} />
                    ) : (
                      <Snowflake size={19} />
                    )}
                  </span>
                  <div>
                    <h3>{typeLabels[t]}区</h3>
                    <p>设备设计目标 {temperatureTargets[t]}℃</p>
                  </div>
                  <span className="xc-zone-count">
                    {pauseReason ? 0 : group.filter((s) => s.status === 'free').length} /{' '}
                    {group.length} 格可预约
                  </span>
                </div>
                <div className="xc-slot-grid">
                  {group.map((s) => {
                    const paused = Boolean(pauseReason && s.status === 'free')
                    const status = paused ? '暂停预约' : statusLabels[s.status]
                    const StatusIcon = paused ? Wrench : slotIcons[s.status]
                    return (
                      <button
                        key={s.id}
                        type="button"
                        className={'xc-slot ' + (paused ? 'maintenance' : s.status)}
                        onClick={() => onBook(s)}
                        disabled={Boolean(reservationBlockReason(fridge, s))}
                        aria-label={[
                          s.id,
                          typeLabels[t],
                          status,
                        ].join(' ')}
                      >
                        <span>
                          <b>{String(s.number).padStart(2, '0')}</b>
                          <StatusIcon size={14} aria-hidden="true" />
                        </span>
                        <small>{status}</small>
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })}
      </div>
    </section>
  )
}

export function Guide() {
  const steps = [
    ['选择点位', '按校园位置查看冰箱的空闲储物格。'],
    ['提交预约', '选好温区和时长，确认模拟费用。'],
    ['存放食品', '密封包装后，在订单中确认存放。'],
    ['按时取出', '在预计结束前取出，或提前延长时间。'],
  ]
  return (
    <details
      id="xc-guide"
      className="xc-section xc-guide xc-disclosure"
      tabIndex={-1}
    >
      <summary>使用指南 <ChevronDown size={17} aria-hidden="true" /></summary>
      <ol>
        {steps.map(([t, b]) => (
          <li key={t}>
            <div>
              <strong>{t}</strong>
              <p>{b}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="xc-guide-foot">
        请保持储物格清洁，避免存放易燃物品、变质食物或未密封的液体。
      </p>
    </details>
  )
}
