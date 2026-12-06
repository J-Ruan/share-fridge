import { fireEvent, render, screen, within } from '@testing-library/react'
import { Link, MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, expect, test, vi } from 'vitest'
import Navigation from './Navigation'

afterEach(() => vi.restoreAllMocks())

test('opens the standalone project page from the mobile menu', () => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  render(
    <MemoryRouter>
      <Navigation />
      <div id="content">
        <Routes>
          <Route path="/" element={<div data-route="/"><main><h1>首页</h1></main></div>} />
          <Route path="/project" element={<div data-route="/project"><main><h1>项目资料</h1></main></div>} />
        </Routes>
      </div>
    </MemoryRouter>,
  )

  fireEvent.click(screen.getByRole('button', { name: '打开菜单' }))
  const menu = screen.getByRole('navigation', { name: '移动导航' })
  const link = within(menu).getByRole('link', { name: '项目资料' })
  expect(link).toHaveAttribute('href', '/project')
  fireEvent.click(link)

  expect(screen.queryByRole('navigation', { name: '移动导航' })).not.toBeInTheDocument()
  expect(screen.getByRole('heading', { name: '项目资料' })).toHaveFocus()
  const desktopNav = within(screen.getByRole('navigation', { name: '项目导航' }))
  expect(desktopNav.getByRole('link', { name: '项目资料' })).toHaveAttribute('aria-current', 'page')
})

test('closes the open mobile menu when the booking link is already current', () => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  render(
    <MemoryRouter initialEntries={['/experience']}>
      <Navigation />
    </MemoryRouter>,
  )
  fireEvent.click(screen.getByRole('button', { name: '打开菜单' }))
  fireEvent.click(screen.getByRole('link', { name: '体验预约' }))
  expect(screen.queryByRole('navigation', { name: '移动导航' })).not.toBeInTheDocument()
})

test('opens the project disclosure before focusing a deep link', () => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  const { container } = render(
    <MemoryRouter initialEntries={['/project#market']}>
      <Navigation />
      <div id="content">
        <div data-route="/project">
          <details>
            <summary>项目资料</summary>
            <section id="market" aria-label="市场调研" />
          </details>
        </div>
      </div>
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
  fireEvent.click(screen.getByRole('link', { name: '打开东区宿舍' }))
  expect(scrollTo).not.toHaveBeenCalled()
})
