import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Compass, GitMerge, HardHat, CheckSquare } from 'lucide-react'
import PageHero from '../../components/common/PageHero'
import CTASection from '../../components/common/CTASection'
import ScrollReveal, { revealVariants } from '../../components/common/ScrollReveal'
import { ROUTES } from '../../routes/routeConfig'
import {
  SERVICES_HERO_IMAGE,
  SERVICES_LIST,
  STRUCTURED_APPROACH,
} from '../../data/servicesData'

const APPROACH_ICONS = {
  Compass,
  GitMerge,
  HardHat,
  CheckSquare,
}

// ─── SECTION 2 — SERVICES OVERVIEW ────────────────────────────────────────────
function ServicesOverviewSection() {
  return (
    <section className="page-section border-b border-steel/20">
      <div className="container-site">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-end mb-14">
          <ScrollReveal className="lg:col-span-7">
            <p className="section-label">Overview</p>
            <h2 className="section-title mb-4">Our Areas of Expertise</h2>
            <div className="divider-gold" />
          </ScrollReveal>

          <ScrollReveal delay={0.1} className="lg:col-span-5">
            <p className="section-body">
              Right Way Commerce Private Limited delivers construction and infrastructure services across civil works, roads, bridges, concrete paving, project management, and planning.
            </p>
          </ScrollReveal>
        </div>

        {/* Structured Quick-Jump Index */}
        <ScrollReveal delay={0.15}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-steel/25">
            {SERVICES_LIST.map((service) => (
              <a
                key={service.id}
                href={`#${service.slug}`}
                className="group p-6 border-r border-b border-steel/25 bg-white hover:bg-navy transition-colors duration-200 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <span className="font-display font-bold text-lg text-gold shrink-0">
                    {service.number}
                  </span>
                  <span className="font-display font-bold text-navy group-hover:text-white text-base transition-colors">
                    {service.title}
                  </span>
                </div>
                <ArrowUpRight
                  size={16}
                  className="text-steel group-hover:text-gold group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0"
                />
              </a>
            ))}
          </div>
        </ScrollReveal>
      </div>
    </section>
  )
}

// ─── SECTION 3 — INDIVIDUAL SERVICE SECTION (Alternating Layout) ─────────────
function ServiceShowcaseRow({ service, index }) {
  const isImageLeft = index % 2 === 0
  const bgClass = index % 2 === 0 ? 'bg-steel/10' : 'bg-white'

  return (
    <section
      id={service.slug}
      className={`py-16 lg:py-24 ${bgClass} border-b border-steel/15 overflow-hidden scroll-mt-20`}
    >
      <div className="container-site">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">

          {/* Image Column */}
          <ScrollReveal
            variant={isImageLeft ? revealVariants.slideLeft : revealVariants.slideRight}
            className={`lg:col-span-6 ${isImageLeft ? 'lg:order-1' : 'lg:order-2'}`}
          >
            <Link
              to={`/services/${service.slug}`}
              className="group block relative aspect-[16/11] overflow-hidden bg-navy border border-steel/20"
            >
              <img
                src={service.image.src}
                alt={service.image.alt}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                loading="lazy"
              />
              {/* Subtle gold edge bar */}
              <div
                className={`absolute top-0 bottom-0 w-1.5 bg-gold ${
                  isImageLeft ? 'left-0' : 'right-0'
                }`}
              />
              {/* Service number plaque */}
              <div className="absolute bottom-0 left-0 bg-navy px-5 py-3 border-t border-r border-gold/60">
                <span className="font-display font-bold text-gold text-sm tracking-widest">
                  {service.number}
                </span>
              </div>
            </Link>
          </ScrollReveal>

          {/* Content Column */}
          <ScrollReveal
            variant={isImageLeft ? revealVariants.slideRight : revealVariants.slideLeft}
            delay={0.1}
            className={`lg:col-span-6 ${isImageLeft ? 'lg:order-2' : 'lg:order-1'}`}
          >
            <div className="flex items-center gap-3 mb-4">
              <span className="font-display font-bold text-gold text-xl">
                {service.number}
              </span>
              <span className="w-8 h-[1px] bg-gold" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-steel">
                Service Area
              </span>
            </div>

            <h3 className="font-display text-3xl lg:text-4xl font-bold text-navy leading-tight mb-5">
              {service.title}
            </h3>

            <p className="text-steel text-base lg:text-lg leading-relaxed mb-6">
              {service.shortDesc}
            </p>

            {/* Concise Work Areas */}
            <ul className="space-y-2.5 mb-8 pt-5 border-t border-steel/25">
              {service.scopeItems.slice(0, 3).map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-navy/90">
                  <span className="w-1.5 h-1.5 bg-gold mt-2 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <Link
              to={`/services/${service.slug}`}
              className="btn-secondary group"
            >
              Learn More
              <ArrowRight
                size={14}
                className="group-hover:translate-x-0.5 transition-transform"
              />
            </Link>
          </ScrollReveal>
        </div>
      </div>
    </section>
  )
}

// ─── SECTION 4 — WHY OUR APPROACH ─────────────────────────────────────────────
function StructuredApproachSection() {
  return (
    <section className="py-20 lg:py-28 bg-navy text-white relative overflow-hidden">
      {/* Dot texture */}
      <div
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, rgb(var(--color-white-rgb) / 0.5) 1px, transparent 0)`,
          backgroundSize: '28px 28px',
        }}
      />

      <div className="container-site relative z-10">
        <ScrollReveal className="max-w-2xl mb-14">
          <p className="section-label">Methodology</p>
          <h2 className="section-title-white mb-4">
            A Structured Approach to Construction
          </h2>
          <div className="divider-gold mb-5" />
          <p className="text-white/70 text-base lg:text-lg leading-relaxed">
            Every project area follows a disciplined sequence from initial planning through site execution and quality review.
          </p>
        </ScrollReveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-white/15">
          {STRUCTURED_APPROACH.map((block, index) => {
            const Icon = APPROACH_ICONS[block.icon] || Compass
            return (
              <ScrollReveal
                key={block.number}
                delay={index * 0.08}
                className="p-8 lg:p-9 border-r border-b border-white/15 bg-navy hover:bg-black/20 transition-colors duration-200"
              >
                <div className="flex items-center justify-between mb-7">
                  <span className="font-display font-bold text-2xl text-gold">
                    {block.number}
                  </span>
                  <div className="w-10 h-10 border border-gold/50 flex items-center justify-center">
                    <Icon size={18} className="text-gold" />
                  </div>
                </div>

                <h3 className="font-display font-bold text-white text-xl mb-3">
                  {block.title}
                </h3>
                <p className="text-white/70 text-sm leading-relaxed">
                  {block.description}
                </p>
              </ScrollReveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}

// ─── SERVICES PAGE ────────────────────────────────────────────────────────────
export default function Services() {
  const { hash } = useLocation()

  // Handle direct hash anchors including #pcc-works alias from Homepage
  useEffect(() => {
    if (!hash) return
    const rawId = hash.replace('#', '')
    const targetId = rawId === 'pcc-works' ? 'pcc-work' : rawId
    const el = document.getElementById(targetId)
    if (el) {
      setTimeout(() => {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 100)
    }
  }, [hash])

  return (
    <>
      {/* PAGE HERO */}
      <PageHero
        label="Our Services"
        title="Engineering Solutions. Building Progress."
        subtitle="Explore our construction and infrastructure-related service areas."
        breadcrumbs={[
          { label: 'Home', path: ROUTES.HOME },
          { label: 'Services', path: ROUTES.SERVICES },
        ]}
        bgImage={SERVICES_HERO_IMAGE.src}
        bgAlt={SERVICES_HERO_IMAGE.alt}
      />

      {/* SERVICES OVERVIEW */}
      <ServicesOverviewSection />

      {/* INDIVIDUAL SERVICE SECTIONS (01–06) */}
      {SERVICES_LIST.map((service, index) => (
        <ServiceShowcaseRow key={service.id} service={service} index={index} />
      ))}

      {/* WHY OUR APPROACH */}
      <StructuredApproachSection />

      {/* CTA SECTION */}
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
