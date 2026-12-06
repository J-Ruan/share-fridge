import { Box, Snowflake, Thermometer } from 'lucide-react'
import { useState } from 'react'
import { temperatureTargets } from '../../store/analytics'

const hotspots = [
  { id: 'chilled', label: '冷藏区', icon: Thermometer },
  { id: 'frozen', label: '冷冻区', icon: Snowflake },
  { id: 'locker', label: '独立格口', icon: Box },
] as const

const suitableFor = {
  chilled: '按食品标签选择冷藏，适合需要冷藏的乳制品、饮料和切好的水果。',
  frozen: '按食品标签选择冷冻，适合需保持冷冻的速冻食品、肉类和冰品。',
}

export default function FridgeExplorer() {
  const [active, setActive] = useState<(typeof hotspots)[number]['id'] | null>(null)

  return (
    <div className="home-hero-stage">
      <figure className="home-product-photo">
        <img
          width="1400"
          height="1050"
          src={import.meta.env.BASE_URL + 'fridge.webp'}
          alt="一台白色共享冰箱概念机，前面有二十个编号格口"
          fetchPriority="high"
        />
        <figcaption>共享冰箱概念图</figcaption>
        <div role="group" aria-label="探索冰箱结构">
          {hotspots.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={`home-hotspot home-hotspot-${id} ui-glass`}
              aria-controls="fridge-explorer-info"
              aria-pressed={active === id}
              onClick={() => setActive(active === id ? null : id)}
            >
              <Icon size={15} aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      </figure>
      <div
        className="home-hotspot-info"
        data-selection={active ?? undefined}
        id="fridge-explorer-info"
        role="status"
      >
        {active === null ? (
          <p>点选温区或格口查看说明</p>
        ) : active === 'locker' ? (
          <div key={active} className="home-hotspot-detail">
            <strong>单格参考净尺寸 230 × 340 × 240 mm</strong>
            <p>整机参考外廓 1,400 × 750 × 1,950 mm（宽 × 深 × 高）。</p>
            <p>适合尺寸允许的密封容器，存放前应根据食品标签选择温区。</p>
          </div>
        ) : (
          <div key={active} className="home-hotspot-detail">
            <strong>
              设备设计目标 {String(temperatureTargets[active]).replace('-', '−')}℃
            </strong>
            <p>{suitableFor[active]}</p>
          </div>
        )}
      </div>
    </div>
  )
}
