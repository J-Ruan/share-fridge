import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Building2,
  ChevronDown,
  CircleCheck,
  Clock3,
  DoorClosed,
  MapPin,
  Refrigerator,
  Snowflake,
  Thermometer,
  Wrench,
} from 'lucide-react'
import {
  CAMPUS_DEMO_LABEL,
  reservationBlockReason,
  slotCounts,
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
    <div className="xc-toggle ui-glass" role="group" aria-label="筛选存放类型">
      {filters.map((type) => (
        <button
          key={type}
          aria-pressed={filter === type}
          onClick={() => setFilter(type)}
        >
          {type === 'all' ? '全部' : typeLabels[type]}
        </button>
      ))}
    </div>
  )
}

export function StationCards({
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
  return (
    <section
      id="xc-station-list"
      className="xc-section"
      aria-labelledby="xc-station-heading"
      tabIndex={-1}
    >
      <div className="xc-section-title">
        <h2 id="xc-station-heading">{CAMPUS_DEMO_LABEL}</h2>
        <ZoneFilters filter={filter} setFilter={setFilter} />
      </div>
      {filter !== 'all' && (
        <p className="xc-site-prompt">选择点位，下方显示各点位的{typeLabels[filter]}格口余量。</p>
      )}
      <div className="xc-stations">
        {fridges.map((fridge, i) => {
          const counts = slotCounts(
            slots.filter((slot) => (
              slot.fridgeId === fridge.id && (filter === 'all' || slot.type === filter)
            )),
          )
          const pauseReason = reservationBlockReason(fridge)
          const SiteIcon = i === 2 ? BookOpen : Building2
          return (
            <button
              key={fridge.id}
              className="xc-station-card"
              onClick={() => onSelect(fridge.id)}
            >
              <span className="xc-card-top">
                <span className={'xc-site-icon tone-' + i}>
                  <SiteIcon size={22} />
                </span>
                <span className="xc-corner-arrow">
                  <ArrowUpRight size={17} />
                </span>
              </span>
              <span className="xc-card-name">
                <strong>{fridge.location}</strong>
                <span className="xc-fridge-code">{fridge.id}</span>
              </span>
              <span className="xc-site-count">
                <i
                  className={
                    'xc-dot ' + (pauseReason ? 'maintenance' : 'free')
                  }
                />
                <b><em>{pauseReason ? 0 : counts.free}</em> 格可预约</b>
                <span> / 共 {counts.total} 格</span>
              </span>
              <span className={pauseReason ? 'xc-capacity paused' : 'xc-capacity'} aria-hidden="true">
                {statuses.map((s) => (
                  <span
                    key={s}
                    className={'xc-bar-' + s}
                    style={{ flexGrow: counts[s] }}
                  />
                ))}
              </span>
              <span className="xc-mini-stats">
                {pauseReason ? <span>{pauseReason}</span> : (
                  <>
                    <span>使用中 <b>{counts.occupied}</b></span>
                    <span>预约中 <b>{counts.reserved}</b></span>
                    <span>维护中 <b>{counts.maintenance}</b></span>
                  </>
                )}
              </span>
            </button>
          )
        })}
      </div>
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
      <div className="xc-detail-heading ui-glass">
        <div>
          <div className="xc-context">
            <MapPin size={15} /> {CAMPUS_DEMO_LABEL} <span> / </span> {fridge.id}
          </div>
          <h1 id="xc-grid-heading">{fridge.location}</h1>
          <p>选择空闲储物格，预约本次存放。</p>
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
    <section
      id="xc-guide"
      className="xc-section xc-guide"
      aria-labelledby="xc-guide-heading"
      tabIndex={-1}
    >
      <div className="xc-section-title">
        <h2 id="xc-guide-heading">使用指南</h2>
        <Refrigerator size={19} />
      </div>
      <ol>
        {steps.map(([t, b], i) => (
          <li key={t}>
            <small aria-hidden="true">{i + 1}</small>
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
    </section>
  )
}
