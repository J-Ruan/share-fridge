import { ArrowRight, Box, Clock3, Snowflake, Thermometer } from 'lucide-react'
import { Link } from 'react-router-dom'
import BusinessSections from '../features/showcase/BusinessSections'
import MarketSections from '../features/showcase/MarketSections'
import {
  FuturePlans,
  ProductFacts,
  ProjectOverview,
  ServiceFlow,
} from '../features/showcase/ServiceSections'
import { CAMPUS_DEMO_LABEL } from '../store/data'
import '../styles/home.css'
import '../features/showcase/showcase.css'

const services = [
  {
    icon: Thermometer,
    title: '共享冷藏',
    text: '适合临时存放水果、饮品等需要冷藏的食品。',
  },
  {
    icon: Snowflake,
    title: '共享冷冻',
    text: '为需要冷冻保存的食品预留独立温区。',
  },
  {
    icon: Box,
    title: '独立储物格',
    text: `在${CAMPUS_DEMO_LABEL}查看各温区的空闲格口。`,
  },
  {
    icon: Clock3,
    title: '按小时预约',
    text: '线上选择格口和时长，模拟预约、存放与取出。',
  },
]

export default function Home() {
  return (
    <main className="home-page">
      <section className="home-hero" aria-labelledby="home-heading">
        <div className="home-container home-hero-layout">
          <div className="home-hero-copy">
            <span className="home-badge">{CAMPUS_DEMO_LABEL}</span>
            <h1 id="home-heading">
              <span>让每一份新鲜，</span>{' '}
              <span>都有妥善的归处。</span>
            </h1>
            <p className="home-intro">
              鲜存站是面向校园的共享冰箱服务方案，为宿舍空间有限的学生提供按需预约的冷藏与冷冻储物格。
            </p>
            <div className="home-actions">
              <Link className="ui-button ui-primary" to="/experience">
                体验学生端 <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link className="ui-button" to="/admin">
                查看管理后台
              </Link>
            </div>
          </div>
          <div className="home-hero-stage">
            <figure className="home-product-photo">
              <img
                width="1400"
                height="1050"
                src={import.meta.env.BASE_URL + 'fridge.webp'}
                alt="鲜存站白色共享冰箱概念图，配有二十个带编号的储物格"
                fetchPriority="high"
              />
              <figcaption>共享冰箱概念图</figcaption>
            </figure>
            <ProductFacts />
          </div>
        </div>
      </section>
      <ProjectOverview />
      <section
        className="home-container showcase-section home-services"
        id="service"
        aria-labelledby="service-heading"
      >
        <header className="showcase-heading">
          <h2 id="service-heading">核心服务</h2>
        </header>
        <div className="home-cards">
          {services.map(({ icon: Icon, title, text }) => (
            <article key={title}>
              <Icon size={23} aria-hidden="true" />
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>
      <ServiceFlow />
      <MarketSections />
      <BusinessSections />
      <FuturePlans />
      <section
        className="home-container showcase-section showcase-demo"
        aria-labelledby="demo-heading"
      >
        <div className="showcase-demo-panel">
          <div className="showcase-heading">
            <h2 id="demo-heading">亲自体验预约与取货</h2>
            <p>在学生端创建模拟订单，再到管理后台查看格口和营业额如何更新。</p>
          </div>
          <div className="home-actions">
            <Link className="ui-button ui-primary" to="/experience">
              体验学生端 <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link className="ui-button" to="/admin">
              查看管理后台
            </Link>
          </div>
        </div>
      </section>
      <footer className="home-container home-footer">
        <strong>鲜存站 · XianCunZhan</strong>
        <span>课程项目原型 · 设备与订单均为模拟数据</span>
      </footer>
    </main>
  )
}
