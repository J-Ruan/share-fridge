import { ArrowRight, DoorOpen, MapPin, PackageCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import FridgeExplorer from '../features/showcase/FridgeExplorer'
import '../styles/home.css'

const steps = [
  { label: '选格', detail: '选择温区、点位和存放时长。', icon: MapPin },
  { label: '存放', detail: '密封食品，放入对应格口。', icon: DoorOpen },
  { label: '取件', detail: '按时取出，在订单中确认。', icon: PackageCheck },
]

export default function Home() {
  return (
    <main className="home-page">
      <div className="home-container home-hero-layout">
        <section className="home-hero-copy" id="demo" aria-labelledby="home-heading">
          <h1 id="home-heading">校园共享冰箱</h1>
          <p className="home-intro">按小时预约冷藏和冷冻格口。</p>
          <Link className="ui-button ui-primary home-book" to="/experience">
            体验预约 <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </section>
        <FridgeExplorer />
      </div>
      <section className="home-container home-steps" id="service" aria-labelledby="flow-heading">
        <h2 id="flow-heading">三步使用</h2>
        <ol>
          {steps.map(({ label, detail, icon: Icon }) => (
            <li key={label}>
              <Icon size={22} aria-hidden="true" />
              <div>
                <h3>{label}</h3>
                <p>{detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </main>
  )
}
