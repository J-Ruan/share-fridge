import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { cleanup } from '@testing-library/react'
import { MemoryRouter, useLocation, useNavigate } from 'react-router-dom'
import Admin from '../../pages/Admin'
import { actions, getSnapshot, STORAGE_KEY } from '../../store'

beforeEach(async () => {
  await actions.reset()
})
afterEach(cleanup)

function LocationProbe() {
  const navigate = useNavigate()
  return (
    <>
      <span data-testid="admin-location">{useLocation().search}</span>
      <button onClick={() => navigate(-1)}>测试后退</button>
      <button onClick={() => navigate(1)}>测试前进</button>
    </>
  )
}

function renderAdmin(url = '/admin') {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <Admin />
      <LocationProbe />
    </MemoryRouter>,
  )
}

test('clearing orders requires confirmation and updates the reporting totals', async () => {
  renderAdmin()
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
  expect(screen.getByText('暂无订单')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: '经营数据' }))
  expect(screen.getByLabelText('当前模拟订单数').textContent).toContain('0')
})

test('overview keeps alerts and recent orders together while reporting shows income and trends', () => {
  renderAdmin()
  expect(screen.getByRole('heading', { name: '待处理异常' })).toBeInTheDocument()
  const recent = within(screen.getByRole('region', { name: '最近模拟订单' }))
  expect(recent.getAllByRole('row')).toHaveLength(4)
  expect(screen.queryByRole('heading', { name: '每日模拟订单趋势' })).toBeNull()
  expect(screen.queryByLabelText('累计模拟营业额')).toBeNull()

  fireEvent.click(screen.getByRole('button', { name: '全部订单' }))
  expect(screen.getByRole('region', { name: '模拟订单清单' })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: '经营数据' }))
  expect(screen.getByRole('heading', { name: '每日模拟订单趋势' })).toBeInTheDocument()
  expect(screen.getByLabelText('累计模拟营业额')).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: '储物格使用率' })).toBeInTheDocument()
})

test('download includes the current snapshot and resetting restores sample data', async () => {
  const sampleOrderIds = getSnapshot().orders.map((order) => order.id)
  const reservation = await actions.reserve('A01-11', 3)
  await actions.setAnomaly('A01', true)
  const snapshot = getSnapshot()
  renderAdmin()
  fireEvent.click(screen.getByRole('button', { name: '演示控制' }))

  const objectUrl = 'blob:backup'
  const createObjectURL = vi
    .fn<(blob: Blob) => string>()
    .mockReturnValue(objectUrl)
  const revokeObjectURL = vi.fn()
  const download = vi
    .spyOn(HTMLAnchorElement.prototype, 'click')
    .mockImplementation(() => {})
  vi.stubGlobal(
    'URL',
    Object.assign(class extends URL {}, { createObjectURL, revokeObjectURL }),
  )
  vi.useFakeTimers()
  try {
    fireEvent.click(screen.getByRole('button', { name: '导出 JSON' }))
    expect(screen.getByRole('status')).toHaveTextContent('JSON 数据备份已生成')
    expect(download).toHaveBeenCalledOnce()
    const link = download.mock.contexts[0] as HTMLAnchorElement
    expect(link.href).toBe(objectUrl)
    expect(link.download).toMatch(/^鲜存站-模拟数据-\d{4}-\d{2}-\d{2}\.json$/)
    vi.advanceTimersByTime(1000)
    expect(revokeObjectURL).toHaveBeenCalledWith(objectUrl)
  } finally {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    download.mockRestore()
  }

  const backup = createObjectURL.mock.calls[0][0]
  expect(backup.type).toBe('application/json;charset=utf-8')
  const json = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.addEventListener('load', () => resolve(String(reader.result)))
    reader.addEventListener('error', () => reject(reader.error))
    reader.readAsText(backup)
  })
  expect(JSON.parse(json)).toEqual(snapshot)

  fireEvent.click(screen.getByRole('button', { name: '重置演示数据' }))
  fireEvent.click(
    within(screen.getByRole('dialog')).getByRole('button', { name: '取消' }),
  )
  expect(getSnapshot().orders).toContainEqual(reservation)
  fireEvent.click(screen.getByRole('button', { name: '重置演示数据' }))
  fireEvent.click(
    within(screen.getByRole('dialog')).getByRole('button', { name: '确认重置' }),
  )
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  const restored = getSnapshot()
  expect(restored.orders.map((order) => order.id)).toEqual(sampleOrderIds)
  expect(restored.slots).toHaveLength(60)
  expect(restored.fridges[0].anomaly).toBe(false)
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual(restored)
})

test('opening a device’s lockers selects its filter and exposes a keyboard-scrollable table', () => {
  renderAdmin()
  const navigation = within(screen.getByRole('navigation', { name: '后台导航' }))
  fireEvent.click(navigation.getByRole('button', { name: '设备管理' }))
  fireEvent.click(screen.getAllByRole('button', { name: '查看储物格' })[0])

  expect(screen.getByRole('combobox', { name: '冰箱编号' })).toHaveValue('A01')
  const table = screen.getByRole('region', { name: '储物格清单' })
  expect(table).toHaveAttribute('tabindex', '0')
  expect(within(table).getByRole('table')).toBeInTheDocument()
})

test('device and monitoring panels identify their readings as simulated temperatures', () => {
  renderAdmin()
  const navigation = within(screen.getByRole('navigation', { name: '后台导航' }))
  fireEvent.click(navigation.getByRole('button', { name: '设备管理' }))
  expect(screen.getAllByText('冷藏模拟温度')).toHaveLength(3)
  expect(screen.getAllByText('冷冻模拟温度')).toHaveLength(3)

  fireEvent.click(navigation.getByRole('button', { name: '温度监控' }))
  expect(screen.getAllByText('冷藏模拟温度')).toHaveLength(3)
  expect(screen.getAllByText('冷冻模拟温度')).toHaveLength(3)
  expect(screen.getAllByText('设备设计目标 4℃')).toHaveLength(3)
  expect(screen.getAllByText('设备设计目标 -18℃')).toHaveLength(3)
})

test('a shareable admin link restores the order view and selected device and opens that order', () => {
  const order = getSnapshot().orders.find((item) => item.fridgeId === 'A02')!
  renderAdmin(`/admin?view=orders&device=A02&order=${order.id}`)

  expect(screen.getByRole('heading', { name: '订单管理' })).toBeInTheDocument()
  expect(screen.getByRole('combobox', { name: '冰箱编号' })).toHaveValue('A02')
  const details = screen.getByRole('dialog', { name: '模拟订单详情' })
  expect(within(details).getByText(order.id)).toBeInTheDocument()

  fireEvent.click(within(details).getByRole('button', { name: '完成' }))
  expect(screen.getByTestId('admin-location')).toHaveTextContent('?view=orders&device=A02')
  expect(screen.getByTestId('admin-location')).not.toHaveTextContent('order=')
})

test('going back and forward dismisses a stale admin confirmation', () => {
  renderAdmin()
  const navigation = within(screen.getByRole('navigation', { name: '后台导航' }))
  fireEvent.click(navigation.getByRole('button', { name: '演示控制' }))
  fireEvent.click(screen.getByRole('button', { name: '清空演示订单' }))
  expect(screen.getByRole('dialog')).toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: '测试后退' }))
  expect(screen.getByRole('heading', { name: '运营总览' })).toBeInTheDocument()
  expect(screen.queryByRole('dialog')).toBeNull()

  fireEvent.click(screen.getByRole('button', { name: '测试前进' }))
  expect(screen.getByRole('heading', { name: '演示控制' })).toBeInTheDocument()
  expect(screen.queryByRole('dialog')).toBeNull()
})

test('closing an in-app order detail leaves a single order-list history entry', () => {
  renderAdmin()
  const navigation = within(screen.getByRole('navigation', { name: '后台导航' }))
  fireEvent.click(navigation.getByRole('button', { name: '订单管理' }))
  const orders = within(screen.getByRole('region', { name: '模拟订单清单' }))
  fireEvent.click(orders.getAllByRole('button', { name: '详情' })[0])
  const details = screen.getByRole('dialog', { name: '模拟订单详情' })
  fireEvent.click(within(details).getByRole('button', { name: '完成' }))

  expect(screen.getByRole('heading', { name: '订单管理' })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: '测试后退' }))
  expect(screen.getByRole('heading', { name: '运营总览' })).toBeInTheDocument()
})

test('temperature monitoring links to the affected lockers and allows confirmed recovery', async () => {
  await actions.setAnomaly('A01', true)
  renderAdmin('/admin?view=temperature&device=A01')

  expect(screen.getByRole('img', { name: '冷藏模拟温度趋势' })).toBeInTheDocument()
  expect(screen.getByText(/^异常开始 /)).toBeInTheDocument()
  expect(screen.getByText(/暂停新预约/)).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: '查看受影响格口' }))
  expect(screen.getByRole('combobox', { name: '冰箱编号' })).toHaveValue('A01')
  expect(screen.getByTestId('admin-location')).toHaveTextContent('?view=slots&device=A01')

  const navigation = within(screen.getByRole('navigation', { name: '后台导航' }))
  fireEvent.click(navigation.getByRole('button', { name: '温度监控' }))
  fireEvent.click(screen.getByRole('button', { name: '复检并恢复' }))
  const confirmation = screen.getByRole('dialog', { name: '复检并恢复预约' })
  fireEvent.click(within(confirmation).getByRole('button', { name: '确认复检恢复' }))
  await waitFor(() => expect(getSnapshot().fridges[0].anomaly).toBe(false))
  expect(screen.queryByRole('button', { name: '复检并恢复' })).toBeNull()
})

test('keeps an older temperature pause visible when its start time was not recorded', () => {
  const snapshot = getSnapshot()
  const fridges = snapshot.fridges.map((fridge) =>
    fridge.id === 'A01' ? { ...fridge, anomaly: true } : fridge,
  )
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...snapshot, fridges }))
  renderAdmin('/admin?view=temperature&device=A01')

  expect(screen.getByText('异常开始时间未记录')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: '复检并恢复' })).toBeEnabled()
})
