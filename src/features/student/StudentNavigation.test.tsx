import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { expect, it } from 'vitest'
import Experience from '../../pages/Experience'

it('jumps to orders and returns to the campus overview from an open fridge', () => {
  render(<MemoryRouter><Experience /></MemoryRouter>)
  fireEvent.click(screen.getByRole('button', { name: /^东区宿舍 A01/ }))

  const navigation = within(
    screen.getByRole('navigation', { name: '学生服务' }),
  )
  fireEvent.click(navigation.getByRole('button', { name: '订单' }))
  expect(screen.getByRole('region', { name: '我的订单' })).toHaveFocus()

  fireEvent.click(navigation.getByRole('button', { name: '点位' }))
  expect(
    screen.getByRole('heading', { name: '校园共享冰箱' }),
  ).toBeInTheDocument()
})
