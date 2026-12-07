import { useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import Layout from './components/layout/Layout'
import NirmaanLayout from './components/nirmaan/NirmaanLayout'
import { ROUTES } from './routes/routeConfig'

// Public Pages
import Home from './pages/Home/Home'
import About from './pages/About/About'
import Services from './pages/Services/Services'
import ServiceDetail from './pages/Services/ServiceDetail'
import Projects from './pages/Projects/Projects'
import ProjectDetail from './pages/Projects/ProjectDetail'
import Departments from './pages/Departments/Departments'
import Infrastructure from './pages/Infrastructure/Infrastructure'
import Experience from './pages/Experience/Experience'
import Legal from './pages/Legal/Legal'
import Certificates from './pages/Certificates/Certificates'
import Gallery from './pages/Gallery/Gallery'
import Contact from './pages/Contact/Contact'
import Quote from './pages/Quote/Quote'
import Careers from './pages/Careers/Careers'
import NirmaanGurukul from './pages/NirmaanGurukul/NirmaanGurukul'
import NotFound from './pages/NotFound/NotFound'

const SITE_HERO_TITLE = 'Building Roads, Bridges & Civil Infrastructure.'

const ROUTE_PAGE_LABELS = {
  [ROUTES.HOME]: '',
  [ROUTES.ABOUT]: 'About Us',
  [ROUTES.SERVICES]: 'Services',
  [ROUTES.PROJECTS]: 'Projects',
  [ROUTES.DEPARTMENTS]: 'Departments',
  [ROUTES.INFRASTRUCTURE]: 'Infrastructure & Capabilities',
  [ROUTES.EXPERIENCE]: 'Our Experience',
  [ROUTES.LEGAL]: 'Legal & Registrations',
  [ROUTES.CERTIFICATES]: 'Certificates & Documents',
  [ROUTES.GALLERY]: 'Photo Gallery',
  [ROUTES.NIRMAAN_GURUKUL]: 'Nirmaan Gurukul',
  [ROUTES.CAREERS]: 'Careers',
  [ROUTES.CONTACT]: 'Contact Us',
  [ROUTES.QUOTE]: 'Get a Quote',
}

function RouteTitleSync() {
  const { pathname } = useLocation()

  useEffect(() => {
    let pageLabel = ROUTE_PAGE_LABELS[pathname]
    if (!pageLabel && pathname.startsWith('/services/')) pageLabel = 'Services'
    if (!pageLabel && pathname.startsWith('/projects/')) pageLabel = 'Projects'

    document.title = pageLabel
      ? `${pageLabel} — ${SITE_HERO_TITLE} | Right Way Commerce Private Limited`
      : `${SITE_HERO_TITLE} | Right Way Commerce Private Limited`
  }, [pathname])

  return null
}

export default function App() {
  return (
    <>
      <RouteTitleSync />
      <Routes>
      {/* All public routes wrapped in shared Layout (Navbar + Footer) */}
      <Route element={<Layout><Home /></Layout>} path={ROUTES.HOME} />
      <Route element={<Layout><About /></Layout>} path={ROUTES.ABOUT} />
      <Route element={<Layout><Services /></Layout>} path={ROUTES.SERVICES} />
      <Route element={<Layout><ServiceDetail /></Layout>} path={ROUTES.SERVICE_DETAIL} />
      <Route element={<Layout><Projects /></Layout>} path={ROUTES.PROJECTS} />
      <Route element={<Layout><ProjectDetail /></Layout>} path={ROUTES.PROJECT_DETAIL} />
      <Route element={<Layout><Departments /></Layout>} path={ROUTES.DEPARTMENTS} />
      <Route element={<Layout><Infrastructure /></Layout>} path={ROUTES.INFRASTRUCTURE} />
      <Route element={<Layout><Experience /></Layout>} path={ROUTES.EXPERIENCE} />
      <Route element={<Layout><Legal /></Layout>} path={ROUTES.LEGAL} />
      <Route element={<Layout><Certificates /></Layout>} path={ROUTES.CERTIFICATES} />
      <Route element={<Layout><Gallery /></Layout>} path={ROUTES.GALLERY} />
      <Route element={<NirmaanLayout><NirmaanGurukul /></NirmaanLayout>} path={ROUTES.NIRMAAN_GURUKUL} />
      <Route element={<Layout><Contact /></Layout>} path={ROUTES.CONTACT} />
      <Route element={<Layout><Careers /></Layout>} path={ROUTES.CAREERS} />
      <Route element={<Layout><Quote /></Layout>} path={ROUTES.QUOTE} />

      {/* 404 — Not Found (no layout, full-screen design) */}
      <Route element={<NotFound />} path={ROUTES.NOT_FOUND} />
      </Routes>
    </>
  )
}
