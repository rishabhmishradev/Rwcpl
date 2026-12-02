import { useState, useEffect, useRef } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Menu, X, ChevronDown, ArrowRight, Mail, MapPin, Phone } from 'lucide-react'
import { NAV_LINKS, ROUTES } from '../../routes/routeConfig'
import { COMPANY } from '../../data/company'
import logoImg from '../../assets/logo/logo.webp'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(null)
  const [mobileExpanded, setMobileExpanded] = useState(null)
  const location = useLocation()
  const dropdownRef = useRef(null)

  // Scroll detection
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Close mobile nav on route change
  useEffect(() => {
    setMobileOpen(false)
    setMobileExpanded(null)
  }, [location.pathname])

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(null)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Lock body scroll when mobile open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [mobileOpen])

  const isActive = (path) => location.pathname === path

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-navy shadow-xl shadow-navy/20'
            : 'bg-navy/95 backdrop-blur-sm'
        }`}
      >
        {/* Top Corporate Contact Utility Bar (Desktop) */}
        <div className="hidden lg:block bg-black/25 border-b border-white/10">
          <div className="container-site py-1.5 flex items-center justify-between gap-4 text-[11px] text-white/75">
            <div className="flex items-center gap-2 min-w-0">
              <MapPin size={12} className="text-gold shrink-0" />
              <span className="truncate">{COMPANY.fullAddress}</span>
            </div>
            <div className="flex items-center gap-4 shrink-0">
              <a
                href={`mailto:${COMPANY.email}`}
                className="inline-flex items-center gap-1.5 hover:text-gold transition-colors"
              >
                <Mail size={12} className="text-gold shrink-0" />
                <span>{COMPANY.email}</span>
              </a>
              <span className="text-white/25">|</span>
              <div className="inline-flex items-center gap-2">
                <Phone size={12} className="text-gold shrink-0" />
                {COMPANY.phones.map((item, idx) => (
                  <span key={item.number} className="inline-flex items-center gap-2">
                    <a href={item.href} className="hover:text-gold transition-colors">
                      {item.number}
                    </a>
                    {idx < COMPANY.phones.length - 1 && <span className="text-white/30">·</span>}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="container-site">
          <nav className="flex items-center justify-between h-16 lg:h-20" ref={dropdownRef}>

            {/* Logo */}
            <Link
              to={ROUTES.HOME}
              className="flex items-center gap-3 shrink-0 group"
              aria-label="Right Way Commerce Private Limited — Home"
            >
              <img
                src={logoImg}
                alt="Right Way Commerce Private Limited"
                className="h-9 lg:h-11 w-auto object-contain"
                draggable={false}
              />
              <div className="hidden sm:block">
                <div className="font-display font-bold text-white text-sm lg:text-base leading-tight tracking-wide group-hover:text-gold transition-colors duration-200">
                  RIGHT WAY
                </div>
                <div className="text-gold/85 text-[9px] lg:text-[10px] uppercase tracking-[0.18em] font-semibold leading-tight mt-0.5">
                  ISO 9001 - 2015 COMPANY
                </div>
              </div>
            </Link>

            {/* Desktop Nav */}
            <ul className="hidden lg:flex items-center gap-0.5 xl:gap-1">
              {NAV_LINKS.map((item) => (
                <li key={item.label} className="relative">
                  {item.dropdown ? (
                    <>
                      <button
                        onClick={() => setDropdownOpen(dropdownOpen === item.label ? null : item.label)}
                        className={`flex items-center gap-1 px-2 xl:px-3 py-2 text-xs xl:text-sm font-medium whitespace-nowrap transition-colors duration-150 rounded-sm ${
                          dropdownOpen === item.label
                            ? 'text-gold'
                            : 'text-white/80 hover:text-white'
                        }`}
                        aria-expanded={dropdownOpen === item.label}
                        aria-haspopup="true"
                      >
                        {item.label}
                        <ChevronDown
                          size={14}
                          className={`transition-transform duration-200 ${
                            dropdownOpen === item.label ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      {/* Dropdown Panel */}
                      {dropdownOpen === item.label && (
                        <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1 w-56 bg-white shadow-2xl border-t-2 border-gold z-50">
                          {item.dropdown.map((sub) => (
                            <Link
                              key={sub.path}
                              to={sub.path}
                              className="dropdown-item border-b border-steel/15 last:border-0"
                              onClick={() => setDropdownOpen(null)}
                            >
                              {sub.label}
                            </Link>
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <NavLink
                      to={item.path}
                      className={({ isActive }) =>
                        `px-2 xl:px-3 py-2 text-xs xl:text-sm font-medium whitespace-nowrap transition-colors duration-150 rounded-sm block ${
                          isActive ? 'text-gold' : 'text-white/80 hover:text-white'
                        }`
                      }
                    >
                      {item.label}
                    </NavLink>
                  )}
                </li>
              ))}
            </ul>

            {/* CTA + Hamburger */}
            <div className="flex items-center gap-3 shrink-0">
              <Link
                to={ROUTES.QUOTE}
                className="hidden lg:inline-flex items-center gap-2 whitespace-nowrap bg-gold text-navy border border-gold text-xs font-semibold uppercase tracking-widest px-4 xl:px-5 py-2.5 hover:bg-navy hover:text-white transition-colors duration-200"
              >
                Get a Quote
                <ArrowRight size={13} />
              </Link>

              <button
                className="lg:hidden p-2 text-white hover:text-gold transition-colors duration-150"
                onClick={() => setMobileOpen(!mobileOpen)}
                aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={mobileOpen}
              >
                {mobileOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </nav>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <>
        {/* Backdrop */}
        {mobileOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/60 lg:hidden"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* Drawer */}
        <div
          className={`fixed top-0 right-0 z-50 h-full w-80 max-w-full bg-navy shadow-2xl lg:hidden transform transition-transform duration-300 ease-in-out ${
            mobileOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
          aria-hidden={!mobileOpen}
        >
          {/* Drawer Header */}
          <div className="flex items-center justify-between px-6 h-16 border-b border-white/10">
            <span className="font-display font-bold text-gold text-sm uppercase tracking-widest">
              Navigation
            </span>
            <button
              onClick={() => setMobileOpen(false)}
              className="p-1.5 text-white/70 hover:text-white transition-colors"
              aria-label="Close menu"
            >
              <X size={20} />
            </button>
          </div>

          {/* Drawer Links */}
          <nav className="overflow-y-auto h-[calc(100%-4rem)] pb-8">
            <ul className="py-2">
              {NAV_LINKS.map((item) => (
                <li key={item.label} className="border-b border-white/5">
                  {item.dropdown ? (
                    <>
                      <button
                        onClick={() =>
                          setMobileExpanded(mobileExpanded === item.label ? null : item.label)
                        }
                        className="flex items-center justify-between w-full px-6 py-4 text-sm font-medium text-white/80 hover:text-white hover:bg-white/5 transition-colors duration-150"
                      >
                        {item.label}
                        <ChevronDown
                          size={15}
                          className={`transition-transform duration-200 ${
                            mobileExpanded === item.label ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {mobileExpanded === item.label && (
                        <ul className="bg-black/20">
                          {item.dropdown.map((sub) => (
                            <li key={sub.path}>
                              <Link
                                to={sub.path}
                                className="block px-8 py-3 text-sm text-white/60 hover:text-gold hover:bg-white/5 transition-colors duration-150 border-b border-white/5 last:border-0"
                              >
                                {sub.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </>
                  ) : (
                    <NavLink
                      to={item.path}
                      className={({ isActive }) =>
                        `block px-6 py-4 text-sm font-medium transition-colors duration-150 ${
                          isActive
                            ? 'text-gold bg-white/5'
                            : 'text-white/80 hover:text-white hover:bg-white/5'
                        }`
                      }
                    >
                      {item.label}
                    </NavLink>
                  )}
                </li>
              ))}
            </ul>

            {/* Mobile CTA */}
            <div className="px-6 pt-6">
              <Link
                to={ROUTES.QUOTE}
                className="flex items-center justify-center gap-2 w-full bg-gold text-navy border border-gold text-sm font-semibold uppercase tracking-widest px-6 py-3.5 hover:bg-navy hover:text-white transition-colors duration-200"
              >
                Get a Quote
                <ArrowRight size={14} />
              </Link>
            </div>

            {/* Mobile Official Contact Details */}
            <div className="px-6 pt-6 mt-6 border-t border-white/10 space-y-3 text-xs text-white/75">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">
                Official Contact Details
              </p>
              <div className="flex items-start gap-2.5">
                <MapPin size={13} className="text-gold shrink-0 mt-0.5" />
                <span className="leading-relaxed">{COMPANY.fullAddress}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail size={13} className="text-gold shrink-0" />
                <a href={`mailto:${COMPANY.email}`} className="hover:text-gold transition-colors break-all">
                  {COMPANY.email}
                </a>
              </div>
              <div className="flex items-start gap-2.5">
                <Phone size={13} className="text-gold shrink-0 mt-0.5" />
                <div className="flex flex-col gap-1.5">
                  {COMPANY.phones.map((item) => (
                    <a key={item.number} href={item.href} className="hover:text-gold transition-colors">
                      {item.number}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </nav>
        </div>
      </>
    </>
  )
}
