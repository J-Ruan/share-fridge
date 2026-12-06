import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Navigation from './layouts/Navigation'

const Home = lazy(() => import('./pages/Home'))
const Project = lazy(() => import('./pages/Project'))
const Experience = lazy(() => import('./pages/Experience'))
const Admin = lazy(() => import('./pages/Admin'))
const projectAnchors = new Set(['#intro', '#market', '#business', '#budget', '#forecast', '#operations'])

export default function App() {
  const { pathname, hash } = useLocation()
  let homeRedirect: string | undefined
  if (pathname === '/') {
    if (projectAnchors.has(hash)) homeRedirect = '/project' + hash
    else if (hash === '#materials') homeRedirect = '/project'
  }
  return (
    <>
      <a
        href="#content"
        className="skip-link"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('content')?.focus()
        }}
      >
        跳到主要内容
      </a>
      <Navigation />
      <div id="content" tabIndex={-1}>
        <Suspense
          fallback={
            <div role="status" className="page-loading">
              正在加载鲜存站…
            </div>
          }
        >
          <div key={pathname} data-route={pathname} className={pathname === '/' ? undefined : 'ui-enter'}>
            <Routes>
              <Route path="/" element={homeRedirect ? <Navigate replace to={homeRedirect} /> : <Home />} />
              <Route path="/project" element={<Project />} />
              <Route path="/experience" element={<Experience />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="*" element={<Navigate replace to="/" />} />
            </Routes>
          </div>
        </Suspense>
      </div>
    </>
  )
}
