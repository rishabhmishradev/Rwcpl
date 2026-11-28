import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, CheckCircle2, Mail, MapPin, Phone, PhoneCall } from 'lucide-react'
import PageHero from '../../components/common/PageHero'
import CTASection from '../../components/common/CTASection'
import ScrollReveal from '../../components/common/ScrollReveal'
import { ROUTES } from '../../routes/routeConfig'
import { SERVICES_LIST } from '../../data/servicesData'
import { COMPANY } from '../../data/company'

export default function ServiceDetail() {
  const { slug } = useParams()

  const currentIndex = SERVICES_LIST.findIndex(
    (item) => item.slug === slug || item.aliasSlugs?.includes(slug)
  )
  const service = currentIndex >= 0 ? SERVICES_LIST[currentIndex] : null

  if (!service) {
    return (
      <>
        <PageHero
          label="Our Services"
          title="Service Not Found"
          subtitle="The requested service area does not exist or may have been moved."
          breadcrumbs={[
            { label: 'Home', path: ROUTES.HOME },
            { label: 'Services', path: ROUTES.SERVICES },
            { label: 'Not Found', path: `/services/${slug}` },
          ]}
        />
        <section className="page-section">
          <div className="container-site text-center py-10">
            <p className="text-steel text-base mb-8">
              Please return to the main Services page to explore all available areas of expertise.
            </p>
            <Link to={ROUTES.SERVICES} className="btn-primary inline-flex">
              <ArrowLeft size={15} />
              Back to Services
            </Link>
          </div>
        </section>
      </>
    )
  }

  const prevService = currentIndex > 0 ? SERVICES_LIST[currentIndex - 1] : null
  const nextService =
    currentIndex < SERVICES_LIST.length - 1 ? SERVICES_LIST[currentIndex + 1] : null

  return (
    <>
      {/* Dynamic Service Hero */}
      <PageHero
        label={`Service ${service.number} · Our Services`}
        title={service.title}
        subtitle={service.shortDesc}
        breadcrumbs={[
          { label: 'Home', path: ROUTES.HOME },
          { label: 'Services', path: ROUTES.SERVICES },
          { label: service.title, path: `/services/${service.slug}` },
        ]}
        bgImage={service.image.src}
        bgAlt={service.image.alt}
      />

      {/* Main Content */}
      <section className="page-section">
        <div className="container-site">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">

            {/* Left Editorial Body */}
            <div className="lg:col-span-8">
              <ScrollReveal>
                <Link
                  to={ROUTES.SERVICES}
                  className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-steel hover:text-navy mb-8 transition-colors"
                >
                  <ArrowLeft size={14} />
                  All Services
                </Link>

                {/* Primary Photo */}
                <div className="relative aspect-[16/9] overflow-hidden bg-navy border border-steel/20 mb-10">
                  <img
                    src={service.image.src}
                    alt={service.image.alt}
                    className="w-full h-full object-cover"
                    loading="eager"
                  />
                  <div className="absolute top-0 left-0 w-1.5 h-full bg-gold" />
                </div>

                {/* Narrative */}
                <p className="section-label">Service Overview</p>
                <h2 className="font-display text-3xl font-bold text-navy mb-5">
                  {service.title}
                </h2>
                <div className="divider-gold mb-7" />

                <div className="space-y-5 mb-12">
                  {service.overview.map((paragraph, idx) => (
                    <p key={idx} className="section-body">
                      {paragraph}
                    </p>
                  ))}
                </div>

                {/* Scope / Work Areas */}
                <div className="bg-steel/10 border border-steel/20 border-t-[3px] border-t-gold p-8 lg:p-10 mb-12">
                  <h3 className="font-display font-bold text-navy text-xl mb-6">
                    {service.scopeTitle}
                  </h3>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {service.scopeItems.map((item) => (
                      <li key={item} className="flex items-start gap-3 text-sm text-navy leading-relaxed">
                        <CheckCircle2 size={16} className="text-gold shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Previous / Next Service Switcher */}
                <div className="pt-8 border-t border-steel/25 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                  {prevService ? (
                    <Link
                      to={`/services/${prevService.slug}`}
                      className="group flex items-center gap-3 p-4 border border-steel/25 hover:border-navy transition-colors"
                    >
                      <ArrowLeft size={16} className="text-gold group-hover:-translate-x-0.5 transition-transform shrink-0" />
                      <div>
                        <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-steel">
                          Previous Service
                        </span>
                        <span className="font-display font-bold text-navy text-sm">
                          {prevService.number}. {prevService.title}
                        </span>
                      </div>
                    </Link>
                  ) : (
                    <div />
                  )}

                  {nextService && (
                    <Link
                      to={`/services/${nextService.slug}`}
                      className="group flex items-center justify-end gap-3 p-4 border border-steel/25 hover:border-navy transition-colors text-right"
                    >
                      <div>
                        <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-steel">
                          Next Service
                        </span>
                        <span className="font-display font-bold text-navy text-sm">
                          {nextService.number}. {nextService.title}
                        </span>
                      </div>
                      <ArrowRight size={16} className="text-gold group-hover:translate-x-0.5 transition-transform shrink-0" />
                    </Link>
                  )}
                </div>
              </ScrollReveal>
            </div>

            {/* Right Sidebar */}
            <aside className="lg:col-span-4 space-y-8">
              <ScrollReveal delay={0.1}>
                {/* All Services Directory */}
                <div className="border border-steel/25 bg-white">
                  <div className="bg-navy px-6 py-4 border-b-2 border-gold">
                    <h3 className="font-display font-bold text-white text-sm uppercase tracking-widest">
                      Service Areas
                    </h3>
                  </div>
                  <ul className="divide-y divide-steel/20">
                    {SERVICES_LIST.map((item) => {
                      const isActive = item.slug === service.slug
                      return (
                        <li key={item.id}>
                          <Link
                            to={`/services/${item.slug}`}
                            className={`flex items-center justify-between px-6 py-4 text-sm font-medium transition-colors ${
                              isActive
                                ? 'bg-steel/10 text-navy border-l-[3px] border-l-gold font-semibold'
                                : 'text-steel hover:text-navy hover:bg-steel/5'
                            }`}
                          >
                            <span className="flex items-center gap-3">
                              <span className="font-display font-bold text-xs text-gold">
                                {item.number}
                              </span>
                              <span>{item.title}</span>
                            </span>
                            <ArrowRight size={13} className={isActive ? 'text-gold' : 'text-steel/50'} />
                          </Link>
                        </li>
                      )
                    })}
                  </ul>
                </div>

                {/* Direct Enquiry Box */}
                <div className="bg-navy text-white p-7 border-t-[3px] border-gold mt-8">
                  <div className="w-10 h-10 border border-gold/60 flex items-center justify-center mb-5">
                    <PhoneCall size={18} className="text-gold" />
                  </div>
                  <h3 className="font-display font-bold text-white text-xl mb-3">
                    Discuss a Project
                  </h3>
                  <p className="text-white/70 text-sm leading-relaxed mb-5">
                    Connect with Right Way Commerce Private Limited regarding {service.title.toLowerCase()} requirements.
                  </p>
                  <ul className="space-y-2.5 text-xs text-white/75 mb-6 pb-5 border-b border-white/10">
                    <li className="flex items-start gap-2">
                      <MapPin size={13} className="text-gold shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{COMPANY.fullAddress}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Mail size={13} className="text-gold shrink-0" />
                      <a href={`mailto:${COMPANY.email}`} className="hover:text-gold transition-colors break-all">
                        {COMPANY.email}
                      </a>
                    </li>
                    <li className="flex items-start gap-2">
                      <Phone size={13} className="text-gold shrink-0 mt-0.5" />
                      <div className="flex flex-col gap-1">
                        {COMPANY.phones.map((item) => (
                          <a key={item.number} href={item.href} className="hover:text-gold transition-colors">
                            {item.number}
                          </a>
                        ))}
                      </div>
                    </li>
                  </ul>
                  <div className="space-y-3">
                    <Link to={ROUTES.QUOTE} className="btn-primary w-full justify-center">
                      Get a Quote
                      <ArrowRight size={14} />
                    </Link>
                    <Link to={ROUTES.CONTACT} className="btn-outline-white w-full justify-center">
                      Contact Us
                    </Link>
                  </div>
                </div>
              </ScrollReveal>
            </aside>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <CTASection
        title="Looking for Construction Solutions?"
        subtitle="Let's discuss your construction and infrastructure requirements."
        primaryLabel="Explore Our Projects"
        primaryPath={ROUTES.PROJECTS}
        secondaryLabel="Get a Quote"
        secondaryPath={ROUTES.QUOTE}
        dark={false}
      />
    </>
  )
}
