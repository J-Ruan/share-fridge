import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import Experience from './Experience'

afterEach(cleanup)

it('reserves a chilled slot, stores food, extends the order and releases the slot after pickup', async () => {
  render(<Experience />)
  fireEvent.click(screen.getByRole('button', { name: /^东区宿舍 A01/ }))
  const available = screen.getAllByRole('button', {
    name: /A01-\d+ 冷藏 空闲/,
  })[0]
  const slotId = available.getAttribute('aria-label')!.split(' ')[0]
  fireEvent.click(available)
  const dialog = within(screen.getByRole('dialog'))
  fireEvent.change(dialog.getByRole('spinbutton', { name: '预计存放时长' }), {
    target: { value: '3' },
  })
  expect(dialog.getByText('¥3.00')).toBeTruthy()
  fireEvent.click(dialog.getByRole('button', { name: '确认预约' }))
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  const orderContent = () =>
    within(screen.getAllByRole('article', { name: new RegExp(slotId) })[0])
  fireEvent.click(orderContent().getByRole('button', { name: '确认存放' }))
  fireEvent.click(
    within(screen.getByRole('dialog')).getByRole('button', {
      name: '确认存放',
    }),
  )
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  fireEvent.click(orderContent().getByRole('button', { name: '延长时间' }))
  fireEvent.click(
    within(screen.getByRole('dialog')).getByRole('button', {
      name: '确认延长',
    }),
  )
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  expect(orderContent().getByText('¥4.00')).toBeTruthy()
  fireEvent.click(orderContent().getByRole('button', { name: '取出食品' }))
  fireEvent.click(
    within(screen.getByRole('dialog')).getByRole('button', {
      name: '确认取出',
    }),
  )
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  expect(
    screen.getByRole('button', { name: slotId + ' 冷藏 空闲' }),
  ).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: /历史订单/ }))
  expect(orderContent().getByText('已完成')).toBeTruthy()
})
