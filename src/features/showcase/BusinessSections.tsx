import {
  ArrowLeftRight,
  Building2,
  CreditCard,
  Handshake,
  Users,
} from 'lucide-react'
import {
  forecast,
  initialBudget,
  monthlyBudget,
  percentLabel,
  yuan,
} from './projectModel'

const relationships = [
  {
    actor: '学生用户',
    icon: Users,
    gives: '预约需求、按时收费或会员套餐费用',
    receives: '可预约的冷藏与冷冻格口',
  },
  {
    actor: '校园场地方',
    icon: Building2,
    gives: '服务点位、电力与巡检协调',
    receives: '约定的场地合作费用',
  },
  {
    actor: '合作商家',
    icon: Handshake,
    gives: '活动备货、团体套餐等合作需求',
    receives: '按约定提供的短时存储服务',
  },
]

function BudgetTable({
  title,
  rows,
  total,
}: {
  title: string
  rows: { label: string; amount: number }[]
  total: number
}) {
  return (
    <div className="showcase-table-wrap">
      <table className="showcase-table">
        <caption>{title} · 预算假设</caption>
        <thead>
          <tr>
            <th scope="col">项目</th>
            <th scope="col" className="showcase-amount">
              金额
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ label, amount }) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              <td className="showcase-amount">{yuan(amount)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">合计</th>
            <td className="showcase-amount">{yuan(total)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}

export default function BusinessSections() {
  const {
    rates,
    shares,
    averageRate,
    hoursPerOrder,
    daysPerMonth,
    scenarios,
    monthlyCost,
    initialTotal,
    breakEven,
    breakEvenWhole,
  } = forecast
  const maxRevenue = Math.max(...scenarios.map((scenario) => scenario.revenue))

  return (
    <div className="home-container">
      <section
        id="business"
        className="showcase-section"
        aria-labelledby="business-heading"
      >
        <header className="showcase-heading">
          <h2 id="business-heading">商业模式</h2>
          <p>规划收入来自单次使用收费、会员套餐及校园商家合作。</p>
        </header>
        <figure className="ui-panel showcase-model">
          <figcaption>
            <CreditCard size={22} aria-hidden="true" />
            <strong>鲜存站平台</strong>
            <span>统筹预约、计费与点位运营</span>
          </figcaption>
          <ul aria-label="平台合作关系">
            {relationships.map(({ actor, icon: Icon, gives, receives }) => (
              <li key={actor}>
                <ArrowLeftRight
                  className="showcase-connector"
                  size={20}
                  aria-hidden="true"
                />
                <div className="showcase-actor">
                  <h3>
                    <Icon size={19} aria-hidden="true" />
                    {actor}
                  </h3>
                  <dl>
                    <div>
                      <dt>向平台提供</dt>
                      <dd>{gives}</dd>
                    </div>
                    <div>
                      <dt>从平台获得</dt>
                      <dd>{receives}</dd>
                    </div>
                  </dl>
                </div>
              </li>
            ))}
          </ul>
        </figure>
      </section>
      <section id="budget" className="showcase-section" aria-labelledby="budget-heading">
        <header className="showcase-heading">
          <h2 id="budget-heading">成本预算</h2>
          <p>预算假设仅用于方案测算，实际采购以询价为准。</p>
        </header>
        <div className="showcase-pair">
          <BudgetTable
            title="初始投资"
            rows={initialBudget}
            total={initialTotal}
          />
          <BudgetTable
            title="月度运营成本"
            rows={monthlyBudget}
            total={monthlyCost}
          />
        </div>
      </section>
      <section
        id="forecast"
        className="showcase-section"
        aria-labelledby="forecast-heading"
      >
        <header className="showcase-heading">
          <h2 id="forecast-heading">收益预测</h2>
          <p>
            模拟经营情景按单次使用收费测算，暂未纳入会员套餐和商家合作收入。
          </p>
        </header>
        <div className="showcase-assumptions">
          <div>
            <span>
              冷藏 {yuan(rates.chilled)}/小时 · {percentLabel(shares.chilled)}
            </span>
            <span>
              冷冻 {yuan(rates.frozen)}/小时 · {percentLabel(shares.frozen)}
            </span>
          </div>
          <div>
            <span>加权平均价</span>
            <strong>{averageRate.toFixed(1)} 元/小时</strong>
          </div>
          <div>
            <span>平均每笔</span>
            <strong>{hoursPerOrder} 小时</strong>
          </div>
          <div>
            <span>月运营天数</span>
            <strong>{daysPerMonth} 天</strong>
          </div>
        </div>
        <p className="showcase-note">
          月收入 = 日均订单 × 平均每笔时长 × 加权平均价 × 月运营天数。运营结余 =
          月收入 − 月运营成本。
        </p>
        <div
          className="showcase-table-wrap showcase-forecast-table"
          role="region"
          tabIndex={0}
          aria-label="模拟经营情景表"
        >
          <table className="showcase-table showcase-scenarios">
            <thead>
              <tr>
                <th scope="col">情景</th>
                <th scope="col">日均订单</th>
                <th scope="col">月收入</th>
                <th scope="col">月运营成本</th>
                <th scope="col">月度运营结余</th>
              </tr>
            </thead>
            <tbody>
              {scenarios.map(({ name, dailyOrders, revenue, surplus }) => (
                <tr
                  key={name}
                  className={name === '基础' ? 'showcase-base-case' : undefined}
                >
                  <th scope="row">{name}</th>
                  <td>{dailyOrders} 笔</td>
                  <td>
                    {yuan(revenue)}
                    <div className="showcase-bar" aria-hidden="true">
                      <span
                        style={{ width: `${(revenue / maxRevenue) * 100}%` }}
                      />
                    </div>
                  </td>
                  <td>{yuan(monthlyCost)}</td>
                  <td>{yuan(surplus)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="ui-panel showcase-break-even">
          <strong>日均 {breakEvenWhole} 笔可覆盖月度运营成本</strong>
          <p>
            {monthlyCost} ÷（{hoursPerOrder} × {averageRate.toFixed(1)} ×{' '}
            {daysPerMonth}）≈ {breakEven.toFixed(2)}，按整笔订单向上取整。
          </p>
          <p>简化测算未计入设备折旧、税费和融资成本。</p>
        </div>
      </section>
    </div>
  )
}
