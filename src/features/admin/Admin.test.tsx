import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { cleanup } from '@testing-library/react'
import Admin from '../../pages/Admin'
import { actions, getSnapshot, STORAGE_KEY } from '../../store'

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
  expect(screen.getByLabelText('当前模拟订单数').textContent).toContain('0')
  expect(screen.getByText('暂无订单')).toBeTruthy()
})

test('download includes the current snapshot and resetting restores sample data', async () => {
  const sampleOrderIds = getSnapshot().orders.map((order) => order.id)
  const reservation = await actions.reserve('A01-11', 3)
  await actions.setAnomaly('A01', true)
  const snapshot = getSnapshot()
  render(<Admin />)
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
  render(<Admin />)
  const navigation = within(screen.getByRole('navigation', { name: '后台导航' }))
  fireEvent.click(navigation.getByRole('button', { name: '设备管理' }))
  fireEvent.click(screen.getAllByRole('button', { name: '查看储物格' })[0])

  expect(screen.getByRole('combobox', { name: '冰箱编号' })).toHaveValue('A01')
  const table = screen.getByRole('region', { name: '储物格清单' })
  expect(table).toHaveAttribute('tabindex', '0')
  expect(within(table).getByRole('table')).toBeInTheDocument()
})

test('device and monitoring panels identify their readings as simulated temperatures', () => {
  render(<Admin />)
  const navigation = within(screen.getByRole('navigation', { name: '后台导航' }))
  fireEvent.click(navigation.getByRole('button', { name: '设备管理' }))
  expect(screen.getAllByText('冷藏模拟温度')).toHaveLength(3)
  expect(screen.getAllByText('冷冻模拟温度')).toHaveLength(3)

  fireEvent.click(navigation.getByRole('button', { name: '温度监控' }))
  expect(screen.getAllByText('冷藏模拟温度')).toHaveLength(3)
  expect(screen.getAllByText('冷冻模拟温度')).toHaveLength(3)
  expect(screen.getByText(/设备设计目标.*4℃/)).toBeInTheDocument()
})
