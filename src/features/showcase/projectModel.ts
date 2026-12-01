import { campusSites } from '../../store/data'
import { rates } from '../../store/pricing'

const sampleSize = 200
const surveyQuestions = [
  { label: '存在食品临时冷藏需求', percent: 68 },
  { label: '宿舍缺少方便使用的冷藏空间', percent: 61 },
  { label: '愿意尝试附近的共享冰箱服务', percent: 74 },
  { label: '在价格合理时愿意付费', percent: 63 },
]

export const survey = {
  sampleSize,
  answers: surveyQuestions.map((row) => ({
    ...row,
    count: Math.round((row.percent * sampleSize) / 100),
  })),
}

export const initialBudget = [
  { label: `冰箱设备 ${campusSites.length} 台`, amount: 13500 },
  { label: '智能锁及温控模块', amount: 3000 },
  { label: '安装与线路改造', amount: 1500 },
  { label: '品牌及宣传', amount: 600 },
  { label: '清洁安全物资', amount: 400 },
  { label: '备用资金', amount: 1000 },
]

export const monthlyBudget = [
  { label: '电费', amount: 450 },
  { label: '场地合作费用', amount: 600 },
  { label: '清洁维护', amount: 400 },
  { label: '设备维护储备', amount: 300 },
  { label: '网络及其他', amount: 100 },
]

const chilledShare = 0.6
const frozenShare = 1 - chilledShare
const hoursPerOrder = 5
const daysPerMonth = 30
const averageRate = rates.chilled * chilledShare + rates.frozen * frozenShare
const sum = (rows: { amount: number }[]) =>
  rows.reduce((total, row) => total + row.amount, 0)
const monthlyCost = sum(monthlyBudget)
const monthlyRevenuePerDailyOrder = averageRate * hoursPerOrder * daysPerMonth
const breakEven = monthlyCost / monthlyRevenuePerDailyOrder

const scenarios = [
  { name: '保守', dailyOrders: 8 },
  { name: '基础', dailyOrders: 15 },
  { name: '乐观', dailyOrders: 22 },
].map((scenario) => {
  const revenue =
    Math.round(scenario.dailyOrders * monthlyRevenuePerDailyOrder * 100) / 100
  return { ...scenario, revenue, surplus: revenue - monthlyCost }
})

export const forecast = {
  rates,
  shares: { chilled: chilledShare, frozen: frozenShare },
  hoursPerOrder,
  daysPerMonth,
  averageRate,
  initialTotal: sum(initialBudget),
  monthlyCost,
  scenarios,
  breakEven,
  breakEvenWhole: Math.ceil(breakEven),
}

export const yuan = (value: number) => `${value.toLocaleString('zh-CN')} 元`
export const percentLabel = (fraction: number) =>
  `${Math.round(fraction * 100)}%`
