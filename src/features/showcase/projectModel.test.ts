import { describe, expect, it } from 'vitest'
import { forecast, survey } from './projectModel'

describe('showcase planning data', () => {
  it('converts each simulated survey percentage to a count against the same sample', () => {
    expect(survey.sampleSize).toBe(200)
    expect(
      survey.answers.map(({ percent, count }) => [percent, count]),
    ).toEqual([
      [68, 136],
      [61, 122],
      [74, 148],
      [63, 126],
    ])
  })

  it('derives each forecast and the break-even volume from the budget and weighted rates', () => {
    expect(forecast.initialTotal).toBe(20000)
    expect(forecast.monthlyCost).toBe(1850)
    expect(forecast).toMatchObject({
      rates: { chilled: 1, frozen: 1.5 },
      shares: { chilled: 0.6, frozen: 0.4 },
      hoursPerOrder: 5,
      daysPerMonth: 30,
    })
    expect(forecast.averageRate).toBeCloseTo(1.2)
    expect(
      forecast.scenarios.map(({ dailyOrders, revenue, surplus }) => [
        dailyOrders,
        revenue,
        surplus,
      ]),
    ).toEqual([
      [8, 1440, -410],
      [15, 2700, 850],
      [22, 3960, 2110],
    ])
    expect(forecast.breakEven).toBeCloseTo(10.28, 2)
    expect(forecast.breakEvenWhole).toBe(11)
  })
})
