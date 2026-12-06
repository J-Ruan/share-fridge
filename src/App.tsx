import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Navigation from './layouts/Navigation'
const Home = lazy(() => import('./pages/Home'))
const Experience = lazy(() => import('./pages/Experience'))
const Admin = lazy(() => import('./pages/Admin'))
export default function App() {
  const { pathname } = useLocation()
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
          <div key={pathname} className={pathname === '/' ? undefined : 'ui-enter'}>
            <Routes>
              <Route path="/" element={<Home />} />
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
