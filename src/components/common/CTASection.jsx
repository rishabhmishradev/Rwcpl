import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { ROUTES } from '../../routes/routeConfig'

/**
 * CTASection — reusable call-to-action block
 * Props:
 *  - title: string
 *  - subtitle: string (optional)
 *  - primaryLabel: string
 *  - primaryPath: string
 *  - secondaryLabel: string (optional)
 *  - secondaryPath: string (optional)
 *  - dark: bool (default true — dark bg)
 */
export default function CTASection({
  title = 'Ready to Build With Us?',
  subtitle = 'Get in touch with our team to discuss your construction and infrastructure requirements.',
  primaryLabel = 'Get a Quote',
  primaryPath = ROUTES.QUOTE,
  secondaryLabel = 'Contact Us',
  secondaryPath = ROUTES.CONTACT,
  dark = true,
}) {
  return (
    <section
      className={`py-16 lg:py-24 ${
        dark ? 'bg-navy' : 'bg-steel/10'
      }`}
    >
      <div className="container-site">
        <div className="max-w-3xl mx-auto text-center">
          <div className={`divider-gold mx-auto mb-6`} />
          <h2
            className={`font-display text-3xl lg:text-4xl font-bold leading-tight mb-5 ${
              dark ? 'text-white' : 'text-navy'
            }`}
          >
            {title}
          </h2>
          {subtitle && (
            <p
              className={`text-base lg:text-lg leading-relaxed mb-8 ${
                dark ? 'text-white/70' : 'text-steel'
              }`}
            >
              {subtitle}
            </p>
          )}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to={primaryPath}
              className="btn-primary"
            >
              {primaryLabel}
              <ArrowRight size={15} />
            </Link>
            {secondaryLabel && (
              <Link
                to={secondaryPath}
                className={dark ? 'btn-outline-white' : 'btn-secondary'}
              >
                {secondaryLabel}
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
