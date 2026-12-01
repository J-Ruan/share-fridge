import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import { afterEach, beforeEach, expect, test } from 'vitest'
import { cleanup } from '@testing-library/react'
import Admin from '../../pages/Admin'
import { actions } from '../../store'

beforeEach(async () => {
  await actions.reset()
})
afterEach(cleanup)

test('clearing orders requires confirmation and updates the dashboard totals', async () => {
  render(<Admin />)
  fireEvent.click(screen.getByRole('button', { name: '演示控制' }))
  fireEvent.click(screen.getByRole('button', { name: '清空演示订单' }))
  fireEvent.click(
    within(screen.getByRole('dialog')).getByRole('button', { name: '取消' }),
  )
  expect(screen.queryByRole('dialog')).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: '清空演示订单' }))
  fireEvent.click(
    within(screen.getByRole('dialog')).getByRole('button', {
      name: '确认清空',
    }),
  )
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  fireEvent.click(screen.getByRole('button', { name: '运营总览' }))
  expect(screen.getByLabelText('当前订单数').textContent).toContain('0')
  expect(screen.getByText('暂无订单')).toBeTruthy()
})

test('opening a device’s lockers selects its filter and exposes a keyboard-scrollable table', () => {
  render(<Admin />)
  const navigation = within(screen.getByRole('navigation', { name: '后台导航' }))
  fireEvent.click(navigation.getByRole('button', { name: '设备管理' }))
  fireEvent.click(screen.getAllByRole('button', { name: '查看储物格' })[0])

  expect(screen.getByRole('combobox', { name: '冰箱编号' })).toHaveValue('A01')
  const table = screen.getByRole('region', { name: '储物格清单' })
  expect(table).toHaveAttribute('tabindex', '0')
  expect(within(table).getByRole('table')).toBeInTheDocument()
})
