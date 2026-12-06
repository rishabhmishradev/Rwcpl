import { Routes, Route } from 'react-router-dom'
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

export default function App() {
  return (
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
  )
}
