import { fireEvent, render, screen, within } from '@testing-library/react'
import { Link, MemoryRouter } from 'react-router-dom'
import { afterEach, expect, test, vi } from 'vitest'
import Navigation from './Navigation'

afterEach(() => vi.restoreAllMocks())

test('moves focus to the selected project section from the mobile menu', () => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  render(
    <MemoryRouter>
      <Navigation />
      <section id="intro" aria-label="项目背景" />
    </MemoryRouter>,
  )

  const section = screen.getByRole('region', { name: '项目背景' })
  section.scrollIntoView = () => {}
  fireEvent.click(screen.getByRole('button', { name: '打开菜单' }))
  const menu = screen.getByRole('navigation', { name: '移动导航' })
  expect(within(menu).getByRole('link', { name: '模拟预约储物格' })).toHaveAttribute('href', '/experience')
  const link = within(menu).getByRole('link', { name: '项目背景' })
  link.focus()
  fireEvent.click(link)

  expect(section).toHaveFocus()
})

test('opens project materials before focusing a previously shared market link', () => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  const { container } = render(
    <MemoryRouter initialEntries={['/#market']}>
      <Navigation />
      <details>
        <summary>项目资料</summary>
        <section id="market" aria-label="市场调研" />
      </details>
    </MemoryRouter>,
  )

  expect(container.querySelector('details')).toHaveAttribute('open')
  expect(screen.getByRole('region', { name: '市场调研' })).toHaveFocus()
})

test('keeps scroll in place when a student changes the selected point in the URL', () => {
  const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  render(
    <MemoryRouter initialEntries={['/experience']}>
      <Navigation />
      <Link to="/experience?site=A01">打开东区宿舍</Link>
    </MemoryRouter>,
  )

  scrollTo.mockClear()
  expect(screen.getByRole('link', { name: '模拟预约储物格' })).toHaveAttribute('aria-current', 'page')
  fireEvent.click(screen.getByRole('link', { name: '打开东区宿舍' }))
  expect(scrollTo).not.toHaveBeenCalled()
})
