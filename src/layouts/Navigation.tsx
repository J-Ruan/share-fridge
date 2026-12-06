import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowUpRight, Menu, X } from 'lucide-react'
const sections = [
  ['首页', '/'],
  ['项目背景', '/#intro'],
  ['冰箱怎么工作', '/#product'],
  ['亲自预约', '/#demo'],
  ['项目资料', '/#materials'],
] as const
const studentLabel = '模拟预约储物格'

function focusSection(section: HTMLElement) {
  const disclosure = section.closest('details')
  if (disclosure) disclosure.open = true
  if (disclosure === section) {
    const summary = disclosure.querySelector('summary')
    summary?.focus({ preventScroll: true })
    section.scrollIntoView?.()
    return
  }
  section.tabIndex = -1
  section.focus({ preventScroll: true })
  section.scrollIntoView?.()
}

export default function Navigation() {
  const { pathname, hash } = useLocation()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    setOpen(false)
    if (pathname !== '/' || !hash) {
      window.scrollTo(0, 0)
      return
    }
    const id = hash.slice(1)
    const target = document.getElementById(id)
    if (target) focusSection(target)
    else {
      const observer = new MutationObserver(() => {
        const section = document.getElementById(id)
        if (section) {
          focusSection(section)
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
    <Link
      className={pathname + hash === url ? 'nav-current' : ''}
      key={url}
      aria-current={
        pathname + hash === url
          ? url === '/'
            ? 'page'
            : 'location'
          : undefined
      }
      to={url}
      onClick={() => {
        setOpen(false)
        if (hash && pathname + hash === url) {
          const target = document.getElementById(hash.slice(1))
          if (target) focusSection(target)
        }
      }}
    >
      {pathname === '/' && url === '/#demo' ? '预约演示说明' : label}
    </Link>
  ))
  return (
    <header className={
      'site-header' + (pathname === '/' ? ' site-header-home' : '') + (scrolled ? ' elevated' : '')
    }>
      <div className="site-header-inner ui-glass">
        <Link className="wordmark" to="/">
          <img
            src={import.meta.env.BASE_URL + 'mark.svg'}
            width="37"
            height="37"
            alt=""
          />
          <span>
            鲜存站<small>XIANCUNZHAN</small>
          </span>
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
          >
            {studentLabel} <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
          <Link
            className="nav-admin"
            aria-current={pathname === '/admin' ? 'page' : undefined}
            to="/admin"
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
            aria-current={
              pathname === '/experience' ? 'page' : undefined
            }
            to="/experience"
            onClick={() => setOpen(false)}
          >
            {studentLabel}
          </Link>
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
