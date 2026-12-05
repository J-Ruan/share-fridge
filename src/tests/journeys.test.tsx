import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeAll, beforeEach, expect, test, vi } from 'vitest'
import App from '../App'
import { actions, getSnapshot, STORAGE_KEY } from '../store'

beforeAll(async () => {
  // Production preview covers lazy loading. Warm the modules before
  // timing the integration assertions inside the test worker.
  await Promise.all([
    import('../pages/Home'),
    import('../pages/Experience'),
    import('../pages/Admin'),
  ])
})

beforeEach(async () => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  await actions.reset()
})

async function openStudentPage() {
  return act(async () =>
    render(
      <MemoryRouter initialEntries={['/experience']}>
        <App />
      </MemoryRouter>,
    ),
  )
}

async function openEastDorm() {
  fireEvent.click(
    await screen.findByRole('button', { name: /^东区宿舍 A01/ }),
  )
}

test('the project page labels the campus demo, equipment targets and budget assumptions', async () => {
  await act(async () =>
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    ),
  )

  expect(screen.getByRole('list', { name: '校园演示点位' })).toBeInTheDocument()
  expect(
    within(screen.getByRole('region', { name: '产品设计' })).getByText(
      /设备设计目标/,
    ),
  ).toBeInTheDocument()
  const navigation = within(screen.getByRole('navigation', { name: '项目导航' }))
  fireEvent.click(navigation.getByRole('link', { name: '项目资料' }))
  expect(
    screen.getByRole('table', { name: /初始投资.*预算假设/ }),
  ).toBeInTheDocument()
  expect(screen.queryByText(/星河大学/)).not.toBeInTheDocument()
})

test('a student reservation appears in the admin order list after changing routes', async () => {
  await actions.clearOrders()
  await openStudentPage()
  expect(screen.getByRole('heading', { name: '校园演示点位' })).toBeInTheDocument()
  const studentOrders = within(screen.getByRole('region', { name: '我的订单' }))
  expect(studentOrders.getByText('模拟订单')).toBeInTheDocument()
  await openEastDorm()
  expect(screen.getByText('设备设计目标 4℃')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'A01-01 冷藏 空闲' }))
  const form = within(screen.getByRole('dialog'))
  fireEvent.change(form.getByRole('spinbutton', { name: '预计存放时长' }), {
    target: { value: '3' },
  })
  fireEvent.click(form.getByRole('button', { name: '确认预约' }))
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  const id = getSnapshot().orders[0].id

  await act(async () => {
    fireEvent.click(screen.getByRole('link', { name: '管理后台' }))
  })
  fireEvent.click(await screen.findByRole('button', { name: '订单管理' }))
  const orderList = within(screen.getByRole('region', { name: '模拟订单清单' }))
  const order = within(await orderList.findByRole('row', { name: new RegExp(id) }))
  expect(order.getByText('待存放')).toBeInTheDocument()
  expect(order.getByText('A01-01')).toBeInTheDocument()
  expect(order.getByText(/3\.00/)).toBeInTheDocument()
})

test('an open student grid receives a maintenance change from another tab and preserves it on remount', async () => {
  await actions.setSlotMaintenance('A01-01', true)
  const maintenanceSnapshot = localStorage.getItem(STORAGE_KEY)!
  await actions.setSlotMaintenance('A01-01', false)
  const view = await openStudentPage()
  await openEastDorm()
  expect(screen.getByRole('button', { name: 'A01-01 冷藏 空闲' })).toBeEnabled()

  act(() => {
    const oldValue = localStorage.getItem(STORAGE_KEY)
    localStorage.setItem(STORAGE_KEY, maintenanceSnapshot)
    window.dispatchEvent(
      new StorageEvent('storage', {
        key: STORAGE_KEY,
        oldValue,
        newValue: maintenanceSnapshot,
        storageArea: localStorage,
      }),
    )
  })
  expect(
    await screen.findByRole('button', { name: 'A01-01 冷藏 维护中' }),
  ).toBeDisabled()

  view.unmount()
  await openStudentPage()
  await openEastDorm()
  expect(
    screen.getByRole('button', { name: 'A01-01 冷藏 维护中' }),
  ).toBeDisabled()
})
