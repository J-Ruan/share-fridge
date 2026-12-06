import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import { MemoryRouter, useNavigate } from 'react-router-dom'
import { afterEach, beforeEach, expect, it } from 'vitest'
import Experience from './Experience'
import { actions } from '../store'

afterEach(cleanup)
beforeEach(() => actions.reset())

function openExperience(url = '/experience') {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <Experience />
    </MemoryRouter>,
  )
}

function NavigationControls() {
  const navigate = useNavigate()
  return (
    <>
      <button onClick={() => navigate(-1)}>Back</button>
      <button onClick={() => navigate(1)}>Forward</button>
    </>
  )
}

it('keeps the point list ready and reveals the selectable map on demand', () => {
  openExperience()
  const stationList = within(screen.getByRole('region', { name: '校园演示点位' }))
  expect(stationList.getByRole('button', { name: '冷藏' })).toBeVisible()
  expect(stationList.getByRole('button', { name: /^东区宿舍 A01/ })).toBeVisible()
  const mapToggle = screen.getByText('查看点位图')
  expect(mapToggle.closest('details')).not.toHaveAttribute('open')
  fireEvent.click(mapToggle)
  fireEvent.click(screen.getByRole('button', { name: '前往 A03 点位' }))
  expect(screen.getByRole('heading', { name: '第一教学区' })).toBeVisible()
})

it('offers pickup directly for the order ending next', async () => {
  await actions.reserve('A01-01', 4)
  const order = await actions.reserve('A02-11', 1)
  await actions.store(order.id)
  openExperience()

  const next = within(screen.getByRole('region', { name: '下一步' }))
  expect(next.getByText(/A02-11/)).toBeVisible()
  expect(next.getByText(/另有 1 笔/)).toBeVisible()
  fireEvent.click(next.getByRole('button', { name: '取出食品' }))
  const dialog = within(screen.getByRole('dialog', { name: '取出食品' }))
  expect(dialog.getByText(/A02-11/)).toBeVisible()
})

it('shows the selected reservation location once before confirmation', () => {
  openExperience('/experience?site=A01&zone=chilled')
  fireEvent.click(screen.getByRole('button', { name: 'A01-01 冷藏 空闲' }))
  const dialog = within(screen.getByRole('dialog'))
  expect(dialog.getAllByText(/A01-01/)).toHaveLength(1)
  const summary = within(dialog.getByRole('group', { name: '预约确认信息' }))
  expect(summary.getByText(/东区宿舍.*A01-01.*冷藏/)).toBeInTheDocument()
  expect(summary.getByText('模拟费用')).toBeInTheDocument()
})

it('compares chilled availability across all sites before opening the selected site', () => {
  openExperience()
  const stations = within(screen.getByRole('region', { name: '校园演示点位' }))
  fireEvent.click(stations.getByRole('button', { name: '冷藏' }))
  expect(stations.getByRole('button', { name: /^东区宿舍 A01/ })).toHaveTextContent('7 格可预约')
  expect(stations.getByRole('button', { name: /^西区宿舍 A02/ })).toHaveTextContent('6 格可预约')
  expect(stations.getByRole('button', { name: /^第一教学区 A03/ })).toHaveTextContent('6 格可预约')
  fireEvent.click(stations.getByRole('button', { name: /^西区宿舍 A02/ }))

  expect(screen.getByRole('heading', { name: '西区宿舍' })).toBeVisible()
  expect(screen.getByRole('button', { name: '冷藏', pressed: true })).toBeVisible()
  expect(screen.queryByRole('heading', { name: '冷冻区' })).not.toBeInTheDocument()
})

it('announces the replacement slot and recalculates the confirmation after quick duration selection', () => {
  openExperience('/experience?site=A01&zone=chilled')
  fireEvent.click(screen.getByRole('button', { name: 'A01-01 冷藏 空闲' }))
  const dialog = within(screen.getByRole('dialog'))
  fireEvent.click(dialog.getByRole('button', { name: '冷冻' }))
  fireEvent.click(dialog.getByRole('button', { name: '4 小时' }))

  expect(dialog.getByRole('status')).toHaveTextContent('已改选 A01-11')
  const summary = within(dialog.getByRole('group', { name: '预约确认信息' }))
  expect(summary.getByText('东区宿舍 · A01-11 · 冷冻 · 4 小时')).toBeInTheDocument()
  expect(summary.getByText('模拟费用')).toBeInTheDocument()
  expect(summary.getByText('¥6.00')).toBeInTheDocument()
})

it('opens an existing order and the selected point and zone from a link', async () => {
  const order = await actions.reserve('A02-11', 2)
  openExperience(`/experience?site=A02&zone=frozen&order=${order.id}`)

  expect(screen.getByRole('heading', { name: '西区宿舍' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: '冷冻', pressed: true })).toBeInTheDocument()
  const dialog = within(screen.getByRole('dialog', { name: '订单详情' }))
  expect(dialog.getByText(order.id)).toBeInTheDocument()
  fireEvent.click(dialog.getByRole('button', { name: '关闭弹窗' }))
  expect(screen.getByRole('link', { name: '订单详情' })).toHaveAttribute(
    'href',
    `/experience?site=A02&zone=frozen&order=${order.id}`,
  )
})

it('dismisses an in-app order detail without adding a duplicate entry to browser history', async () => {
  await actions.reserve('A02-11', 2)
  render(
    <MemoryRouter initialEntries={['/experience', '/experience?site=A02&zone=frozen']}>
      <NavigationControls />
      <Experience />
    </MemoryRouter>,
  )
  fireEvent.click(screen.getByRole('link', { name: '订单详情' }))
  const dialog = within(screen.getByRole('dialog', { name: '订单详情' }))
  fireEvent.click(dialog.getByRole('button', { name: '关闭弹窗' }))

  expect(screen.getByRole('heading', { name: '西区宿舍' })).toBeVisible()
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Back' }))
  expect(screen.getByRole('heading', { name: '校园共享冰箱' })).toBeVisible()
})

it('shows why the site is paused while leaving the existing pickup available', async () => {
  const order = await actions.reserve('A01-01', 2)
  await actions.store(order.id)
  await actions.setAnomaly('A01', true)
  openExperience('/experience?site=A01')

  expect(screen.getByRole('status')).toHaveTextContent(/温度异常.*暂停/)
  expect(screen.getByRole('button', { name: /A01-03 冷藏/ })).toBeDisabled()
  const next = within(screen.getByRole('region', { name: '下一步' }))
  expect(next.getByRole('button', { name: '取出食品' })).toBeEnabled()
})

it('offers a top shortcut to the current step even while viewing order history', async () => {
  await actions.reserve('A01-01', 2)
  openExperience('/experience?orders=history')

  expect(screen.getByText('待存放')).toBeVisible()
  fireEvent.click(screen.getByRole('button', { name: '查看当前订单' }))
  const orders = screen.getByRole('region', { name: '我的订单' })
  expect(orders).toHaveFocus()
  expect(within(orders).getByRole('button', { name: '确认存放' })).toBeVisible()
})

it('shows a local-data notice when a shared order is unavailable in this browser', () => {
  openExperience('/experience?order=unknown-order')

  expect(screen.getByRole('status')).toHaveTextContent('当前浏览器未找到此模拟订单。')
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

it('discards the previous selection when navigating away from an open reservation', () => {
  render(
    <MemoryRouter initialEntries={['/experience', '/experience?site=A01']}>
      <NavigationControls />
      <Experience />
    </MemoryRouter>,
  )
  fireEvent.click(screen.getByRole('button', { name: 'A01-01 冷藏 空闲' }))
  expect(screen.getByRole('dialog')).toBeVisible()

  fireEvent.click(screen.getByRole('button', { name: 'Back' }))
  expect(screen.getByRole('heading', { name: '校园共享冰箱' })).toBeVisible()
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'Forward' }))
  expect(screen.getByRole('heading', { name: '东区宿舍' })).toBeVisible()
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

it('reserves a chilled slot, stores food, extends the order and releases the slot after pickup', async () => {
  openExperience()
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
