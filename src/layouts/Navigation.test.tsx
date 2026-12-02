import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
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
  const link = within(menu).getByRole('link', { name: '项目背景' })
  link.focus()
  fireEvent.click(link)

  expect(section).toHaveFocus()
})
