import {
  AlarmClock,
  Building2,
  ClipboardCheck,
  Clock3,
  MapPin,
  Refrigerator,
  Snowflake,
  SprayCan,
  Thermometer,
  Wallet,
  Wrench,
} from 'lucide-react'
import { CAMPUS_DEMO_LABEL, campusSites } from '../../store/data'
import { temperatureTargets } from '../../store/analytics'

const problems = [
  {
    title: '宿舍空间有限',
    text: '宿舍空间和用电条件限制了个人冰箱的使用。',
    icon: Building2,
  },
  {
    title: '临时需求难以满足',
    text: '买来的饮品和活动食品有时需要短时冷藏。',
    icon: Clock3,
  },
  {
    title: '个人购置成本较高',
    text: '偶尔使用也要承担购置、用电和搬运成本。',
    icon: Wallet,
  },
]

const slotsPerZone = 10
const zones = [
  {
    label: '冷藏区',
    temperature: temperatureTargets.chilled,
    icon: Thermometer,
  },
  { label: '冷冻区', temperature: temperatureTargets.frozen, icon: Snowflake },
]

const operations = [
  {
    title: '设备巡检',
    text: '记录门锁、电源、格口和控制面板状态。',
    icon: ClipboardCheck,
  },
  {
    title: '清洁消毒',
    text: '定期清洁空闲格，污染格暂停预约并消毒复查。',
    icon: SprayCan,
  },
  {
    title: '温度管理',
    text: '按温区检查读数。发现持续偏差时暂停受影响格口。',
    icon: Thermometer,
  },
  {
    title: '食品存放规范',
    text: '要求密封包装、标记存放时间并按标签选择温区。',
    icon: Refrigerator,
  },
  {
    title: '超时处理',
    text: '先提醒用户取件，再按公示规则处理并留存记录。',
    icon: AlarmClock,
  },
  {
    title: '设备故障处理',
    text: '暂停故障设备的预约，联系受影响用户，复检后恢复。',
    icon: Wrench,
  },
]

const roadmap = [
  {
    phase: '校园试点',
    text: '在取得校园许可后安排试点，验证点位需求、温控和运维体验。',
  },
  {
    phase: '服务优化',
    text: '根据试点订单和反馈，调整温区配置、价格方案、巡检和清洁计划。',
  },
  {
    phase: '多校区和多高校推广',
    text: '在验证运营可行性后，评估跨校区选址、合作条件与维护能力。',
  },
]

export function ProjectOverview() {
  return (
    <div className="home-container">
      <section
        id="intro"
        className="showcase-section"
        aria-labelledby="intro-heading"
      >
        <header className="showcase-heading">
          <h2 id="intro-heading">为什么需要鲜存站</h2>
          <p>
            让每一份新鲜，都有妥善的归处。
          </p>
        </header>
        <div className="showcase-grid">
          {problems.map(({ title, text, icon: Icon }) => (
            <article key={title} className="showcase-card ui-panel">
              <Icon size={22} aria-hidden="true" />
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>
      <section
        id="product"
        className="showcase-section showcase-product-section"
        aria-labelledby="product-heading"
      >
        <header className="showcase-heading">
          <h2 id="product-heading">产品设计</h2>
          <p>
            双温区分开控制，独立格口配备智能锁。
          </p>
        </header>
        <figure className="showcase-product">
          <figcaption>
            <strong>双温区结构示意</strong>
            <span>
              设备设计目标 · 每台 {zones.length * slotsPerZone} 个独立格口
            </span>
          </figcaption>
          {zones.map(({ label, temperature, icon: Icon }, zone) => (
            <div key={label} className="showcase-zone">
              <div className="showcase-zone-label">
                <Icon size={18} aria-hidden="true" />
                <strong>{label}</strong>
              </div>
              <p className="showcase-zone-temperature">
                {temperature} <small>℃ · {slotsPerZone} 格</small>
              </p>
              <div className="showcase-compartments" aria-hidden="true">
                {Array.from({ length: slotsPerZone }, (_, slot) => (
                  <span key={slot}>
                    {String(zone * slotsPerZone + slot + 1).padStart(2, '0')}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </figure>
        <p className="project-equipment-dimensions">整机参考外廓 1,400 × 750 × 1,950 mm（宽 × 深 × 高）。</p>
        <div className="showcase-campus">
          <div>
            <h3>校园演示点位</h3>
            <p>试点拟靠近宿舍与教学区，由校方和运营方协调供电与维护。</p>
          </div>
          <ul className="showcase-sites" aria-label={CAMPUS_DEMO_LABEL}>
            {campusSites.map(({ id, location }) => (
              <li key={id}>
                <MapPin size={18} aria-hidden="true" />
                <strong>{location}</strong>
                <span>{id}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}

export function FuturePlans() {
  return (
    <div>
      <div className="home-container">
        <section
          id="operations"
          className="showcase-section"
          aria-labelledby="ops-heading"
        >
          <header className="showcase-heading">
            <h2 id="ops-heading">运营规划</h2>
            <p>面向未来校园试点的日常运维与异常处理方案。</p>
          </header>
          <div className="showcase-grid">
            {operations.map(({ title, text, icon: Icon }) => (
              <article key={title} className="showcase-card ui-panel">
                <Icon size={22} aria-hidden="true" />
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="showcase-section" aria-labelledby="roadmap-heading">
          <header className="showcase-heading">
            <h2 id="roadmap-heading">发展规划</h2>
          </header>
          <ol className="showcase-timeline">
            {roadmap.map(({ phase, text }, index) => (
              <li key={phase}>
                <span>阶段 {index + 1}</span>
                <h3>{phase}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  )
}
