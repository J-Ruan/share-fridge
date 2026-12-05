import {
  AlarmClock,
  ArrowRight,
  Building2,
  ClipboardCheck,
  Clock3,
  DoorOpen,
  MapPin,
  PackageCheck,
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
    text: '床位和收纳已经占用大部分空间，额外添置冰箱会增加用电与管理负担。',
    icon: Building2,
  },
  {
    title: '临时需求难以满足',
    text: '水果、饮品和活动食品在上课或活动前后需要短时冷藏。',
    icon: Clock3,
  },
  {
    title: '个人购置成本较高',
    text: '偶尔需要冷藏的学生也要承担购置、用电和搬运成本。',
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

const steps = [
  { title: '选择点位', text: '查看附近设备与空闲格。', icon: MapPin },
  { title: '选择储物格', text: '按食品要求选冷藏或冷冻。', icon: Refrigerator },
  { title: '确认预约', text: '选择时长并查看预计费用。', icon: ClipboardCheck },
  { title: '放入食品', text: '密封包装并确认已存放。', icon: DoorOpen },
  {
    title: '按时取出',
    text: '确认取出，结束订单并释放格口。',
    icon: PackageCheck,
  },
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

export function ProductFacts() {
  return (
    <dl className="home-product-facts ui-glass" aria-label="共享冰箱设计规格">
      <div>
        <dt>{CAMPUS_DEMO_LABEL}</dt>
        <dd>
          {campusSites.length} <small>处</small>
        </dd>
      </div>
      <div>
        <dt>每台设计格口</dt>
        <dd>
          {zones.length * slotsPerZone} <small>格</small>
        </dd>
      </div>
      <div>
        <dt>设备设计目标</dt>
        <dd>
          {temperatureTargets.chilled}<small>°C</small> /{' '}
          {temperatureTargets.frozen}<small>°C</small>
        </dd>
      </div>
    </dl>
  )
}

export function ProjectOverview() {
  return (
    <div className="home-container">
      <section
        id="intro"
        className="showcase-section"
        aria-labelledby="intro-heading"
      >
        <header className="showcase-heading">
          <h2 id="intro-heading">项目背景与校园痛点</h2>
          <p>
            校园里的冷藏需求常由一盒水果、一杯饮品或一次活动触发。鲜存站面向这些短时存放场景。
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
        className="showcase-section showcase-solution"
        aria-labelledby="solution-heading"
      >
        <header className="showcase-heading">
          <h2 id="solution-heading">解决方案</h2>
          <p>
            在宿舍和教学区附近集中布置共享冰箱。学生按需预约独立格口，用完即释放，场地方与运营人员共同协调供电和维护。
          </p>
        </header>
        <ul className="showcase-sites" aria-label={CAMPUS_DEMO_LABEL}>
          {campusSites.map(({ id, location }) => (
            <li key={id}>
              <MapPin size={18} aria-hidden="true" />
              <strong>{location}</strong>
              <span>{id}</span>
            </li>
          ))}
        </ul>
        <p className="showcase-note">以上为校园演示点位，仅用于体验预约流程。</p>
      </section>
      <section
        className="showcase-section showcase-product-section"
        aria-labelledby="product-heading"
      >
        <header className="showcase-heading">
          <h2 id="product-heading">产品设计</h2>
          <p>
            概念方案采用独立编号格口、智能锁与分区温控。管理后台演示设备状态和模拟温度。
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
      </section>
    </div>
  )
}

export function ServiceFlow() {
  return (
    <section
      className="home-container showcase-section"
      aria-labelledby="flow-heading"
    >
      <header className="showcase-heading">
        <h2 id="flow-heading">服务流程</h2>
      </header>
      <ol className="showcase-flow">
        {steps.map(({ title, text, icon: Icon }, index) => (
          <li key={title}>
            <span className="showcase-flow-icon">
              <Icon size={23} aria-hidden="true" />
            </span>
            {index < steps.length - 1 && (
              <ArrowRight
                className="showcase-flow-arrow"
                size={17}
                aria-hidden="true"
              />
            )}
            <h3>{title}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

export function FuturePlans() {
  return (
    <div className="showcase-band showcase-planning">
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
