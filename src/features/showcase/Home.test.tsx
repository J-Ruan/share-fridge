import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { expect, test } from 'vitest'
import Home from '../../pages/Home'

test('refrigerator hotspots explain each storage option and the reference dimensions', () => {
  render(<Home />, { wrapper: MemoryRouter })
  const hotspots = within(screen.getByRole('group', { name: '探索冰箱结构' }))
  const chilled = hotspots.getByRole('button', { name: '冷藏区' })
  const frozen = hotspots.getByRole('button', { name: '冷冻区' })
  const locker = hotspots.getByRole('button', { name: '独立格口' })
  const description = screen.getByRole('status')

  expect(chilled).toHaveAttribute('aria-pressed', 'false')
  expect(frozen).toHaveAttribute('aria-pressed', 'false')
  expect(locker).toHaveAttribute('aria-pressed', 'false')
  expect(description).toHaveTextContent('点选温区或格口查看说明')
  expect(description).not.toHaveTextContent('设备设计目标')
  fireEvent.click(chilled)
  expect(chilled).toHaveAttribute('aria-pressed', 'true')
  expect(description).toHaveTextContent('设备设计目标 4℃')
  fireEvent.click(frozen)
  expect(frozen).toHaveAttribute('aria-pressed', 'true')
  expect(chilled).toHaveAttribute('aria-pressed', 'false')
  expect(description).toHaveTextContent('设备设计目标 −18℃')
  expect(description).toHaveTextContent(/食品标签.*冷冻/)
  fireEvent.click(locker)
  expect(description).toHaveTextContent('单格参考净尺寸 230 × 340 × 240 mm')
  expect(description).toHaveTextContent('整机参考外廓 1,400 × 750 × 1,950 mm')
  fireEvent.click(locker)
  expect(locker).toHaveAttribute('aria-pressed', 'false')
  expect(description).toHaveTextContent('点选温区或格口查看说明')
})

test('project data disclosures keep simulated reports out of the initial reading flow', () => {
  const { container } = render(<Home />, { wrapper: MemoryRouter })
  const materials = container.querySelector<HTMLDetailsElement>('#materials')!
  expect(materials).not.toHaveAttribute('open')
  expect(materials).toHaveTextContent('市场调研')
  expect(materials).toHaveTextContent('预算假设')
  expect(materials).toHaveTextContent('运营规划')
  expect(screen.getByRole('heading', { name: '亲自体验预约与取货' })).toBeVisible()
})
