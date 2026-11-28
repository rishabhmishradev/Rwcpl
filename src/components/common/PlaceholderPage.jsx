import { Link } from 'react-router-dom'
import { Construction, ArrowRight } from 'lucide-react'
import PageHero from '../../components/common/PageHero'
import CTASection from '../../components/common/CTASection'
import { ROUTES } from '../../routes/routeConfig'

/**
 * PlaceholderPage — a reusable scaffold for pages under construction.
 * Replace with real content in future phases.
 */
export default function PlaceholderPage({ title, subtitle, label }) {
  return (
    <>
      <PageHero title={title} subtitle={subtitle} label={label} />

      {/* Coming Soon Section */}
      <section className="page-section">
        <div className="container-site">
          <div className="max-w-2xl mx-auto text-center py-16">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-steel/10 border border-steel/20 mb-6">
              <Construction size={28} className="text-gold" />
            </div>
            <h2 className="font-display text-2xl font-bold text-navy mb-3">
              Content Coming Soon
            </h2>
            <p className="text-steel text-sm leading-relaxed mb-8">
              This section is currently being developed. Please check back soon or contact us for more information.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to={ROUTES.CONTACT} className="btn-primary">
                Contact Us
                <ArrowRight size={14} />
              </Link>
              <Link to={ROUTES.HOME} className="btn-secondary">
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      </section>

      <CTASection />
    </>
  )
}
