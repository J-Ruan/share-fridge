import { ArrowRight, Box, Clock3, Snowflake, Thermometer } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import BusinessSections from '../features/showcase/BusinessSections'
import FridgeExplorer from '../features/showcase/FridgeExplorer'
import MarketSections from '../features/showcase/MarketSections'
import {
  FuturePlans,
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
  const pageRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const page = pageRef.current
    if (!page || typeof IntersectionObserver === 'undefined') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const observer = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue
        observer.unobserve(target)
        target.classList.remove('home-scroll-pending')
        const focused = document.activeElement
        if (target.contains(focused) || target.closest('section') === focused) continue
        target.classList.add('home-scroll-enter')
      }
    }, { rootMargin: '0px 0px -56px 0px' })

    const viewportHeight = window.innerHeight
    const targets: Element[] = []
    const modules = page.querySelectorAll(
      '.showcase-section, .showcase-service-flow, .home-materials > header, .home-footer',
    )
    for (const module of modules) {
      const keepTogether = module.querySelector('table, figure, .showcase-bars')
      const useHeading = !keepTogether &&
        (module.matches('.home-services') || module.clientHeight > viewportHeight * 0.72)
      const target = useHeading
        ? module.querySelector(':scope > .showcase-heading, :scope > .showcase-demo-panel, :scope > h3')
        : module
      if (!target || target.getBoundingClientRect().top < viewportHeight) continue
      targets.push(target)
      target.classList.add('home-scroll-pending')
      observer.observe(target)
    }

    return () => {
      observer.disconnect()
      for (const target of targets) target.classList.remove('home-scroll-pending', 'home-scroll-enter')
    }
  }, [])

  return (
    <main className="home-page" ref={pageRef}>
      <section className="home-hero" aria-labelledby="home-heading">
        <div className="home-container home-hero-layout">
          <div className="home-hero-copy">
            <h1 id="home-heading">
              校园共享冰箱，
              <span>按小时预约冷藏或冷冻格</span>
            </h1>
            <p className="home-intro">
              帮宿舍空间有限的学生临时存放食品。
            </p>
            <div className="home-actions">
              <Link className="ui-button ui-primary" to="/experience">
                模拟预约储物格 <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link className="ui-button" to="/admin">
                查看管理后台
              </Link>
            </div>
          </div>
          <FridgeExplorer />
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
        <ServiceFlow />
      </section>
      <section
        className="home-container showcase-section showcase-demo"
        id="demo"
        aria-labelledby="demo-heading"
      >
        <div className="showcase-demo-panel">
          <div className="showcase-heading">
            <h2 id="demo-heading">亲自体验预约与取货</h2>
            <p>在学生端创建模拟订单，再到管理后台查看格口和营业额如何更新。</p>
          </div>
          <div className="home-actions">
            <Link className="ui-button ui-primary" to="/experience">
              模拟预约储物格 <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link className="ui-button" to="/admin">
              查看管理后台
            </Link>
          </div>
        </div>
      </section>
      <section className="home-materials" id="materials" aria-labelledby="materials-label">
        <header className="home-container home-materials-heading">
          <h2 id="materials-label">项目资料</h2>
        </header>
        <nav className="home-container home-materials-links" aria-label="项目资料导航">
          <Link to="/#market">市场调研</Link>
          <Link to="/#business">商业模式</Link>
          <Link to="/#budget">成本预算</Link>
          <Link to="/#forecast">收益预测</Link>
          <Link to="/#operations">运营规划</Link>
        </nav>
        <MarketSections />
        <BusinessSections />
        <FuturePlans />
      </section>
      <footer className="home-container home-footer">
        <strong>鲜存站 · XianCunZhan</strong>
        <span>课程项目原型 · 设备与订单均为模拟数据</span>
      </footer>
    </main>
  )
}
