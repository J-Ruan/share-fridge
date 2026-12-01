import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Building2,
  Circle,
  DoorClosed,
  MapPin,
  Refrigerator,
  Snowflake,
  Thermometer,
} from 'lucide-react'
import {
  slotCounts,
  statusLabels,
  temperatureTargets,
  typeLabels,
} from '../../store'
import type { Fridge, Slot, StorageType } from '../../store/types'

export type TypeFilter = StorageType | 'all'
const types: StorageType[] = ['chilled', 'frozen']

export function StationCards({
  fridges,
  slots,
  onSelect,
}: {
  fridges: Fridge[]
  slots: Slot[]
  onSelect: (id: string) => void
}) {
  return (
    <section className="xc-section" aria-labelledby="xc-station-heading">
      <div className="xc-section-title">
        <h2 id="xc-station-heading">校园服务点位</h2>
        <span>
          <MapPin size={15} /> 星河大学
        </span>
      </div>
      <div className="xc-stations">
        {fridges.map((fridge, i) => {
          const counts = slotCounts(
            slots.filter((slot) => slot.fridgeId === fridge.id),
          )
          const SiteIcon = i === 2 ? BookOpen : Building2
          return (
            <button
              key={fridge.id}
              className="xc-station-card"
              aria-label={'查看' + fridge.location + '储物格'}
              onClick={() => onSelect(fridge.id)}
            >
              <span className="xc-card-top">
                <span className={'xc-site-icon tone-' + i}>
                  <SiteIcon size={22} />
                </span>
                <span className="xc-fridge-code">{fridge.id}</span>
                <ArrowUpRight size={17} className="xc-corner-arrow" />
              </span>
              <strong>{fridge.location}</strong>
              <span className="xc-site-count">
                <i
                  className={
                    'xc-dot ' + (fridge.maintenance ? 'maintenance' : 'free')
                  }
                />
                {fridge.maintenance ? '整机维护中' : counts.free + ' 格空闲'}
                <span> / 共 {counts.total} 格</span>
              </span>
              <span className="xc-capacity" aria-hidden="true">
                {(['free', 'reserved', 'occupied', 'maintenance'] as const).map(
                  (s) => (
                    <span
                      key={s}
                      className={'xc-bar-' + s}
                      style={{ flexGrow: counts[s] }}
                    />
                  ),
                )}
              </span>
              <span className="xc-mini-stats">
                <span>
                  使用中 <b>{counts.occupied}</b>
                </span>
                <span>
                  预约中 <b>{counts.reserved}</b>
                </span>
                <span>
                  维护中 <b>{counts.maintenance}</b>
                </span>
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
  slots,
  filter,
  setFilter,
  onBack,
  onBook,
  onSite,
}: {
  fridge: Fridge
  slots: Slot[]
  filter: TypeFilter
  setFilter: (filter: TypeFilter) => void
  onBack: () => void
  onBook: (slot: Slot) => void
  onSite: (id: string) => void
}) {
  return (
    <section className="xc-grid-section">
      <button onClick={onBack} className="xc-back">
        <ArrowLeft size={16} /> 返回校园点位
      </button>
      <div className="xc-detail-heading">
        <div>
          <div className="xc-context">
            <MapPin size={15} /> 星河大学 <span> / </span> {fridge.id}
          </div>
          <h1>{fridge.location}</h1>
          <p>选择空闲储物格，预约本次存放。</p>
        </div>
        <label className="xc-label-select">
          切换点位
          <select value={fridge.id} onChange={(e) => onSite(e.target.value)}>
            {[
              ...new Map(slots.map((s) => [s.fridgeId, s.fridgeId])).keys(),
            ].map((id) => (
              <option key={id}>{id}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="xc-grid-board">
        <div className="xc-grid-tools">
          <div className="xc-toggle" aria-label="筛选存放类型">
            {(['all', ...types] as TypeFilter[]).map((t) => (
              <button
                key={t}
                aria-pressed={filter === t}
                onClick={() => setFilter(t)}
              >
                {t === 'all' ? '全部' : typeLabels[t]}
              </button>
            ))}
          </div>
          <div className="xc-legend">
            {(['free', 'reserved', 'occupied', 'maintenance'] as const).map(
              (s) => (
                <span key={s}>
                  <i className={'xc-dot ' + s} />
                  {statusLabels[s]}
                </span>
              ),
            )}
          </div>
        </div>
        {fridge.maintenance && (
          <p className="xc-warning" role="status">
            此点位正在模拟维护，暂时无法预约。
          </p>
        )}
        {types
          .filter((t) => filter === 'all' || t === filter)
          .map((t) => {
            const group = slots.filter(
              (slot) => slot.fridgeId === fridge.id && slot.type === t,
            )
            return (
              <div className="xc-slot-group" key={t}>
                <h3>
                  {t === 'chilled' ? (
                    <Thermometer size={17} />
                  ) : (
                    <Snowflake size={17} />
                  )}{' '}
                  {typeLabels[t]}区{' '}
                  <span>目标 {temperatureTargets[t]}℃ · 模拟设置</span>
                </h3>
                <div className="xc-slot-grid">
                  {group.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      className={'xc-slot ' + s.status}
                      onClick={() => onBook(s)}
                      disabled={s.status !== 'free' || fridge.maintenance}
                      aria-label={[
                        s.id,
                        typeLabels[t],
                        statusLabels[s.status],
                      ].join(' ')}
                    >
                      <span>
                        <DoorClosed size={16} />
                        <b>{String(s.number).padStart(2, '0')}</b>
                      </span>
                      <small>
                        <Circle size={6} fill="currentColor" />
                        {statusLabels[s.status]}
                      </small>
                    </button>
                  ))}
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
    <section className="xc-section xc-guide" aria-labelledby="xc-guide-heading">
      <div className="xc-section-title">
        <h2 id="xc-guide-heading">使用指南</h2>
        <Refrigerator size={19} />
      </div>
      <ol>
        {steps.map(([t, b], i) => (
          <li key={t}>
            <small>{String(i + 1).padStart(2, '0')}</small>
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
