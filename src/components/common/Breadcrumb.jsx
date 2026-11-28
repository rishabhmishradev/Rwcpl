import { Link, useLocation } from 'react-router-dom'
import { ChevronRight, Home } from 'lucide-react'

// Map path segments to readable labels
const SEGMENT_LABELS = {
  about: 'About Us',
  services: 'Our Services',
  projects: 'Our Projects',
  departments: 'Our Departments',
  infrastructure: 'Infrastructure & Capabilities',
  experience: 'Our Experience',
  legal: 'Legal & Registrations',
  certificates: 'Certificates & Documents',
  gallery: 'Photo Gallery',
  contact: 'Contact Us',
  'get-a-quote': 'Get a Quote',
}

export default function Breadcrumb({ customCrumbs, className = '' }) {
  const location = useLocation()

  const crumbs = customCrumbs || (() => {
    const segments = location.pathname.split('/').filter(Boolean)
    const items = [{ label: 'Home', path: '/' }]

    segments.forEach((seg, i) => {
      const path = '/' + segments.slice(0, i + 1).join('/')
      const label = SEGMENT_LABELS[seg] || seg.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
      items.push({ label, path })
    })

    return items
  })()

  if (crumbs.length <= 1) return null

  return (
    <nav
      aria-label="Breadcrumb"
      className={`flex items-center gap-1.5 text-xs text-steel ${className}`}
    >
      {crumbs.map((crumb, index) => {
        const isLast = index === crumbs.length - 1
        return (
          <span key={crumb.path} className="flex items-center gap-1.5">
            {index === 0 && <Home size={12} className="text-steel/80" />}
            {isLast ? (
              <span className="text-gold font-medium" aria-current="page">
                {crumb.label}
              </span>
            ) : (
              <Link
                to={crumb.path}
                className="hover:text-navy transition-colors duration-150"
              >
                {crumb.label}
              </Link>
            )}
            {!isLast && <ChevronRight size={11} className="text-steel/50" />}
          </span>
        )
      })}
    </nav>
  )
}
