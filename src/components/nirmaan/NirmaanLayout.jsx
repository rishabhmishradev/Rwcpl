import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Menu, X } from 'lucide-react'
import { ROUTES } from '../../routes/routeConfig'
import '../../styles/nirmaan.css'

const NIRMAAN_NAV_LINKS = [
  { label: 'Home', sectionId: 'nirmaan-home' },
  { label: 'About', sectionId: 'nirmaan-about' },
  { label: 'Learning Areas', sectionId: 'nirmaan-learning' },
  { label: 'Book a Session', sectionId: 'nirmaan-book' },
]

function scrollToNirmaanSection(sectionId) {
  const el = document.getElementById(sectionId)
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

function NirmaanBrandMark({ light = false }) {
  return (
    <div className="flex items-center gap-3">
      <div
        className="w-10 h-10 flex items-center justify-center rounded-sm border shrink-0"
        style={{
          backgroundColor: 'var(--ng-navy)',
          borderColor: 'var(--ng-gold)',
        }}
        aria-hidden="true"
      >
        <span className="ng-serif font-bold text-sm tracking-wider text-[#C49B50]">
          NG
        </span>
      </div>
      <div>
        <div
          className={`ng-serif font-bold text-sm sm:text-base tracking-wide leading-tight ${
            light ? 'text-white' : 'text-[#0C1D33]'
          }`}
        >
          NIRMAAN GURUKUL
        </div>
        <div
          className={`text-[10px] tracking-[0.16em] uppercase font-medium leading-tight ${
            light ? 'text-[#C49B50]' : 'text-[#5A6776]'
          }`}
        >
          Government Contracting Education
        </div>
      </div>
    </div>
  )
}

export default function NirmaanLayout({ children }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { pathname } = useLocation()
  const year = new Date().getFullYear()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  const handleNavClick = (sectionId) => {
    setMobileMenuOpen(false)
    scrollToNirmaanSection(sectionId)
  }

  return (
    <div className="nirmaan-theme min-h-screen flex flex-col">
      {/* Minimal Top Utility Bar — Back to Website is the sole link to corporate site */}
      <div className="bg-[#071322] text-white/75 border-b border-white/10">
        <div className="container-site py-2 flex items-center justify-between gap-4 text-xs">
          <Link
            to={ROUTES.HOME}
            className="inline-flex items-center gap-1.5 font-medium text-white/85 hover:text-[#C49B50] transition-colors"
          >
            <ArrowLeft size={13} />
            <span>Back to Website</span>
          </Link>
          <span className="hidden sm:inline text-[11px] uppercase tracking-[0.18em] text-[#C49B50]">
            A New Beginning in Government Contracting Education
          </span>
        </div>
      </div>

      {/* Dedicated NIRMAAN GURUKUL Navigation */}
      <header className="sticky top-0 z-40 bg-[#FAF8F3]/95 backdrop-blur-md border-b border-[#DCD5C7]">
        <div className="container-site">
          <div className="flex items-center justify-between h-16 lg:h-20 gap-6">
            <button
              type="button"
              onClick={() => handleNavClick('nirmaan-home')}
              className="text-left focus:outline-none"
            >
              <NirmaanBrandMark />
            </button>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-6 lg:gap-8" aria-label="Nirmaan Gurukul Navigation">
              {NIRMAAN_NAV_LINKS.map((item) => (
                <button
                  key={item.sectionId}
                  type="button"
                  onClick={() => handleNavClick(item.sectionId)}
                  className="text-sm font-medium text-[#172331] hover:text-[#C49B50] transition-colors whitespace-nowrap"
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => handleNavClick('nirmaan-book')}
                className="ng-btn-primary !py-2.5 !px-5 whitespace-nowrap"
              >
                ₹99 Session
                <ArrowRight size={13} />
              </button>
            </nav>

            {/* Mobile Drawer Trigger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="md:hidden p-2 text-[#0C1D33] hover:text-[#C49B50] transition-colors"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Panel */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#DCD5C7] bg-[#FAF8F3] px-4 py-4 space-y-2 shadow-lg">
            {NIRMAAN_NAV_LINKS.map((item) => (
              <button
                key={item.sectionId}
                type="button"
                onClick={() => handleNavClick(item.sectionId)}
                className="block w-full text-left px-3 py-2.5 text-sm font-medium text-[#172331] hover:bg-[#F0ECE2] rounded-sm transition-colors"
              >
                {item.label}
              </button>
            ))}
            <div className="pt-2 border-t border-[#DCD5C7]">
              <button
                type="button"
                onClick={() => handleNavClick('nirmaan-book')}
                className="ng-btn-primary w-full"
              >
                Book My ₹99 Session
                <ArrowRight size={13} />
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Independent Content */}
      <main className="flex-1">{children}</main>

      {/* Dedicated NIRMAAN GURUKUL Footer — Zero Corporate Branding */}
      <footer className="bg-[#0C1D33] text-white border-t-2 border-[#C49B50]">
        <div className="container-site py-12 lg:py-14">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 pb-8 border-b border-white/10">
            <div>
              <NirmaanBrandMark light={true} />
              <p className="text-white/65 text-xs sm:text-sm leading-relaxed max-w-md mt-4">
                A New Beginning in Government Contracting Education — helping aspiring contractors understand tenders, infrastructure execution, and practical challenges.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
              {NIRMAAN_NAV_LINKS.map((item) => (
                <button
                  key={item.sectionId}
                  type="button"
                  onClick={() => handleNavClick(item.sectionId)}
                  className="text-white/75 hover:text-[#C49B50] transition-colors"
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => handleNavClick('nirmaan-faq')}
                className="text-white/75 hover:text-[#C49B50] transition-colors"
              >
                FAQs
              </button>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/50">
            <p>© {year} NIRMAAN GURUKUL. Educational Initiative.</p>
            <Link
              to={ROUTES.HOME}
              className="inline-flex items-center gap-1.5 text-white/70 hover:text-[#C49B50] transition-colors"
            >
              <ArrowLeft size={12} />
              <span>Back to Website</span>
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
