import { Box, Snowflake, Thermometer } from 'lucide-react'
import { useState } from 'react'
import { temperatureTargets } from '../../store/analytics'

const hotspots = [
  { id: 'chilled', label: '冷藏区', icon: Thermometer },
  { id: 'frozen', label: '冷冻区', icon: Snowflake },
  { id: 'locker', label: '独立格口', icon: Box },
] as const

const suitableFor = {
  chilled: '需冷藏的饮品、乳制品',
  frozen: '速冻食品、冰品',
}

export default function FridgeExplorer() {
  const [active, setActive] = useState<(typeof hotspots)[number]['id']>('chilled')

  return (
    <section className="home-hero-stage" id="product" aria-label="双温区冰箱">
      <figure className="home-product-photo">
        <img
          width="1400"
          height="1050"
          src={import.meta.env.BASE_URL + 'fridge.webp'}
          alt="一台白色共享冰箱概念机，前面有二十个编号格口"
          fetchPriority="high"
        />
        <div role="group" aria-label="探索冰箱结构">
          {hotspots.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={`home-hotspot home-hotspot-${id}`}
              aria-controls="fridge-explorer-info"
              aria-pressed={active === id}
              onClick={() => setActive(id)}
            >
              <Icon size={15} aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      </figure>
      <p
        className="home-hotspot-info"
        id="fridge-explorer-info"
        role="status"
      >
        {active === 'locker' ? (
          <strong>单格参考净尺寸 230 × 340 × 240 mm</strong>
        ) : (
          <>
            <strong>
              设备设计目标 {String(temperatureTargets[active]).replace('-', '−')}℃
            </strong>
            {' · '}{suitableFor[active]}
          </>
        )}
      </p>
    </section>
  )
}
