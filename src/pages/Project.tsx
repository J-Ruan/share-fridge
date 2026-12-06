import { ChevronDown } from 'lucide-react'
import BusinessSections from '../features/showcase/BusinessSections'
import MarketSections from '../features/showcase/MarketSections'
import { FuturePlans, ProjectOverview } from '../features/showcase/ServiceSections'
import '../features/showcase/showcase.css'
import '../styles/project.css'

const groups = [
  { title: '项目背景与设备规格', Content: ProjectOverview },
  { title: '市场调研与竞品', Content: MarketSections },
  { title: '商业模式与预算', Content: BusinessSections },
  { title: '运营与发展规划', Content: FuturePlans },
]

export default function Project() {
  return (
    <main className="project-page" aria-labelledby="project-heading">
      <header className="home-container project-header">
        <h1 id="project-heading">项目资料</h1>
      </header>
      {groups.map(({ title, Content }) => (
        <details key={title} className="project-group">
          <summary className="home-container">
            {title}
            <ChevronDown size={20} aria-hidden="true" />
          </summary>
          <Content />
        </details>
      ))}
    </main>
  )
}
