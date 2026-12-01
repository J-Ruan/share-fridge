import { CalendarDays, GraduationCap, ShoppingBasket } from 'lucide-react'
import { survey } from './projectModel'

const personas = [
  {
    name: '宿舍学生',
    icon: GraduationCap,
    need: '临时保存水果、饮料和食品。',
    problem: '宿舍可用空间有限，开封食品缺少冷藏位置。',
    solution: '在宿舍附近按小时预约冷藏格。',
  },
  {
    name: '生活型学生',
    icon: ShoppingBasket,
    need: '经常购买生鲜和乳制品，分次取用。',
    problem: '不同食材对存放温度和时长有不同要求。',
    solution: '按食品标签选择温区，在线查看存取时间。',
  },
  {
    name: '活动组织者',
    icon: CalendarDays,
    need: '短时间存放活动食品和饮品。',
    problem: '食品提前到场，活动场地附近缺少临时冷藏设施。',
    solution: '按活动时间在教学区附近预约独立格口。',
  },
]

const alternatives = [
  '个人宿舍小冰箱',
  '普通共享储物柜',
  '便利店临时存储',
  '鲜存站（规划）',
]
const comparison = [
  [
    '使用成本',
    '购置与用电',
    '通常按次或按时',
    '依门店约定',
    '按温区和时长计费',
  ],
  [
    '空间占用',
    '占用个人宿舍空间',
    '占用公共设施空间',
    '占用店内空间',
    '集中布置于校园点位',
  ],
  [
    '冷藏能力',
    '依机型而定',
    '普通柜为常温',
    '依设备与店铺许可',
    '规划冷藏、冷冻双温区',
  ],
  [
    '使用灵活性',
    '个人随时取用',
    '按柜体规则使用',
    '需协商，受营业时间限制',
    '在线预约，自助存取',
  ],
  [
    '校园便利程度',
    '宿舍内可用，受校规限制',
    '取决于现有点位',
    '取决于门店距离',
    '规划覆盖宿舍与教学区',
  ],
]

export default function MarketSections() {
  return (
    <div className="showcase-band showcase-market">
      <div className="home-container">
        <section
          id="market"
          className="showcase-section"
          aria-labelledby="survey-heading"
        >
          <header className="showcase-heading">
            <h2 id="survey-heading">市场调研</h2>
            <p>模拟问卷数据，仅用于项目方案展示，非真实调查结果。</p>
          </header>
          <div className="showcase-survey ui-panel">
            <div className="showcase-sample">
              <span>模拟样本量</span>
              <strong>
                {survey.sampleSize} <small>人</small>
              </strong>
              <p>各题单独统计，同一模拟受访者可以在多题中给出肯定答案。</p>
            </div>
            <ul className="showcase-bars" aria-label="各题模拟作答比例和人数">
              {survey.answers.map(({ label, percent, count }) => (
                <li key={label}>
                  <div>
                    <span>{label}</span>
                    <strong>
                      {percent}% · {count} 人
                    </strong>
                  </div>
                  <div className="showcase-bar" aria-hidden="true">
                    <span style={{ width: `${percent}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
        <section
          className="showcase-section"
          aria-labelledby="personas-heading"
        >
          <header className="showcase-heading">
            <h2 id="personas-heading">用户画像</h2>
            <p>三种模拟用户场景。</p>
          </header>
          <div className="showcase-grid">
            {personas.map(({ name, icon: Icon, need, problem, solution }) => (
              <article key={name} className="ui-panel showcase-card">
                <Icon size={23} aria-hidden="true" />
                <h3>{name}</h3>
                <dl>
                  <div>
                    <dt>需求</dt>
                    <dd>{need}</dd>
                  </div>
                  <div>
                    <dt>痛点</dt>
                    <dd>{problem}</dd>
                  </div>
                  <div>
                    <dt>解决方案</dt>
                    <dd>{solution}</dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        </section>
        <section
          className="showcase-section"
          aria-labelledby="comparison-heading"
        >
          <header className="showcase-heading">
            <h2 id="comparison-heading">竞品分析</h2>
            <p>
              按典型使用方式进行定性比较。实际服务取决于地点、设备和使用规则。
            </p>
          </header>
          <div
            className="showcase-table-wrap"
            role="region"
            tabIndex={0}
            aria-label="校园存储方案对比表"
          >
            <table className="showcase-table showcase-comparison">
              <thead>
                <tr>
                  <th scope="col">对比维度</th>
                  {alternatives.map((name) => (
                    <th key={name} scope="col">
                      {name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {comparison.map(([metric, ...columns]) => (
                  <tr key={metric}>
                    <th scope="row">{metric}</th>
                    {columns.map((value, index) => (
                      <td key={alternatives[index]}>{value}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  )
}
