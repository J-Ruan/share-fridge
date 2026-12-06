import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { ArrowUpRight, Menu, X } from 'lucide-react'
const sections = [
  ['首页', '/'],
  ['项目资料', '/project'],
] as const

function focusTarget(section: HTMLElement, scroll: boolean) {
  const disclosure = section.closest('details')
  if (disclosure) disclosure.open = true
  section.tabIndex = -1
  section.focus({ preventScroll: true })
  if (scroll) section.scrollIntoView?.()
}

export default function Navigation() {
  const { pathname, hash } = useLocation()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const previousPathname = useRef(pathname)
  useEffect(() => {
    setOpen(false)
    const changedPage = pathname !== previousPathname.current
    previousPathname.current = pathname
    if (!hash) {
      window.scrollTo(0, 0)
      if (!changedPage) return
    }
    function findTarget() {
      const page = document.getElementById('content')?.firstElementChild
      if (page?.getAttribute('data-route') !== pathname) return null
      if (hash) {
        const section = document.getElementById(hash.slice(1))
        return page.contains(section) ? section : null
      }
      return page.querySelector<HTMLElement>('main h1')
    }
    const target = findTarget()
    if (target) focusTarget(target, Boolean(hash))
    else {
      const observer = new MutationObserver(() => {
        const section = findTarget()
        if (section) {
          focusTarget(section, Boolean(hash))
          observer.disconnect()
        }
      })
      observer.observe(document.body, { childList: true, subtree: true })
      return () => observer.disconnect()
    }
  }, [pathname, hash])
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 12)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])
  useEffect(() => {
    if (!open) return
    function close(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false)
        menuButton.current?.focus()
      }
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [open])
  const links = sections.map(([label, url]) => (
    <NavLink
      className={({ isActive }) => isActive ? 'nav-current' : undefined}
      key={url}
      end
      to={url}
      onClick={() => setOpen(false)}
    >
      {label}
    </NavLink>
  ))
  return (
    <header className={'site-header' + (scrolled ? ' elevated' : '')}>
      <div className="site-header-inner ui-glass">
        <Link className="wordmark" to="/" onClick={() => setOpen(false)}>
          <img
            src={import.meta.env.BASE_URL + 'mark.svg'}
            width="37"
            height="37"
            alt=""
          />
          <span>鲜存站</span>
          <span className="sr-only"> 首页</span>
        </Link>
        <nav aria-label="项目导航" className="desktop-nav">
          {links}
        </nav>
        <div className="nav-actions">
          <Link
            className="nav-student"
            aria-current={
              pathname === '/experience' ? 'page' : undefined
            }
            to="/experience"
            onClick={() => setOpen(false)}
          >
            体验预约 <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
          <Link
            className="nav-admin"
            aria-current={pathname === '/admin' ? 'page' : undefined}
            to="/admin"
            onClick={() => setOpen(false)}
          >
            管理后台
          </Link>
          <button
            type="button"
            ref={menuButton}
            className="menu-btn"
            aria-label={open ? '关闭菜单' : '打开菜单'}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {open && (
        <nav
          id="mobile-navigation"
          aria-label="移动导航"
          className="mobile-nav ui-glass"
        >
          {links}
          <Link
            aria-current={pathname === '/admin' ? 'page' : undefined}
            to="/admin"
            onClick={() => setOpen(false)}
          >
            管理后台
          </Link>
        </nav>
      )}
    </header>
  )
}
