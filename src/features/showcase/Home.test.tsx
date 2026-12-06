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

  expect(chilled).toHaveAttribute('aria-pressed', 'true')
  expect(description).toHaveTextContent('设备设计目标 4℃')
  fireEvent.click(frozen)
  expect(frozen).toHaveAttribute('aria-pressed', 'true')
  expect(chilled).toHaveAttribute('aria-pressed', 'false')
  expect(description).toHaveTextContent('设备设计目标 −18℃')
  expect(description).toHaveTextContent('速冻食品、冰品')
  fireEvent.click(locker)
  expect(description).toHaveTextContent('单格参考净尺寸 230 × 340 × 240 mm')
})

test('the landing page has a direct booking action and omits project reports', () => {
  render(<Home />, { wrapper: MemoryRouter })
  expect(screen.getByRole('link', { name: '体验预约' })).toHaveAttribute('href', '/experience')
  expect(screen.getByRole('heading', { name: '三步使用' })).toBeVisible()
  expect(screen.queryByText('市场调研')).not.toBeInTheDocument()
  expect(screen.queryByText(/预算假设/)).not.toBeInTheDocument()
})
