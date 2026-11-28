import { Link } from 'react-router-dom'
import { ArrowRight, Calendar, CheckSquare, Compass, GitMerge, HardHat } from 'lucide-react'
import PageHero from '../../components/common/PageHero'
import CTASection from '../../components/common/CTASection'
import ScrollReveal, { revealVariants } from '../../components/common/ScrollReveal'
import { ROUTES } from '../../routes/routeConfig'
import {
  EXPERIENCE_HERO_IMAGE,
  EXPERIENCE_JOURNEY_MILESTONES,
  EXPERIENCE_DOMAINS,
  HISTORICAL_WORK_SUMMARY,
  EXPERIENCE_APPROACH_PRINCIPLES,
} from '../../data/experienceData'

const APPROACH_ICONS = {
  Compass,
  HardHat,
  GitMerge,
  CheckSquare,
}

// ─── SECTION 3 — COMPANY JOURNEY (VERTICAL TIMELINE) ──────────────────────────
function CompanyJourneySection() {
  return (
    <section className="page-section border-b border-steel/20 overflow-hidden">
      <div className="container-site">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">

          {/* Left Sticky Editorial Heading */}
          <ScrollReveal variant={revealVariants.slideLeft} className="lg:col-span-4">
            <p className="section-label">Milestones</p>
            <h2 className="section-title mb-5">A Journey Through Time.</h2>
            <div className="divider-gold mb-6" />
            <p className="section-body">
              Verified corporate and historical milestones documented for Right Way Commerce Private Limited.
            </p>
          </ScrollReveal>

          {/* Right Vertical Timeline */}
          <div className="lg:col-span-8 relative">
            {/* Vertical Gold/Steel Spine */}
            <div className="absolute left-5 sm:left-6 top-2 bottom-2 w-[2px] bg-steel/25" />

            <div className="space-y-12">
              {EXPERIENCE_JOURNEY_MILESTONES.map((milestone, index) => (
                <ScrollReveal key={milestone.year} delay={index * 0.12}>
                  <div className="relative pl-16 sm:pl-20">
                    {/* Timeline Marker */}
                    <div className="absolute left-0 top-1 w-10 h-10 sm:w-12 sm:h-12 bg-navy border-2 border-gold flex items-center justify-center">
                      <Calendar size={17} className="text-gold" />
                    </div>

                    {/* Milestone Content */}
                    <div className="border-l-[3px] border-gold bg-steel/10 p-7 lg:p-9">
                      <span className="font-display font-bold text-3xl sm:text-4xl text-navy block mb-2">
                        {milestone.year}
                      </span>
                      <h3 className="font-display font-bold text-navy text-xl mb-3">
                        {milestone.title}
                      </h3>
                      <p className="text-steel text-base leading-relaxed mb-4">
                        {milestone.description}
                      </p>
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold pt-3 border-t border-steel/20">
                        {milestone.meta}
                      </p>
                    </div>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

// ─── SECTION 4 — EXPERIENCE HIGHLIGHTS (ALTERNATING EDITORIAL COMPOSITION) ────
function ExperienceHighlightsSection() {
  return (
    <section className="page-section-alt border-b border-steel/20 overflow-hidden">
      <div className="container-site">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-end mb-14">
          <ScrollReveal className="lg:col-span-7">
            <p className="section-label">Areas of Activity</p>
            <h2 className="section-title mb-4">Our Experience in Construction.</h2>
            <div className="divider-gold" />
          </ScrollReveal>

          <ScrollReveal delay={0.1} className="lg:col-span-5">
            <p className="section-body">
              Construction and infrastructure categories associated with Right Way Commerce Private Limited’s service scope.
            </p>
          </ScrollReveal>
        </div>

        {/* Alternating Image & Text Editorial Rows */}
        <div className="divide-y divide-steel/25 border-t border-steel/25">
          {EXPERIENCE_DOMAINS.map((domain, index) => {
            const isImageLeft = index % 2 === 0
            return (
              <div
                key={domain.slug}
                className="py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center"
              >
                <ScrollReveal
                  variant={isImageLeft ? revealVariants.slideLeft : revealVariants.slideRight}
                  className={`lg:col-span-5 ${isImageLeft ? 'lg:order-1' : 'lg:order-2'}`}
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-navy border border-steel/20 group">
                    <img
                      src={domain.image.src}
                      alt={domain.image.alt}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div
                      className={`absolute top-0 bottom-0 w-1.5 bg-gold ${
                        isImageLeft ? 'left-0' : 'right-0'
                      }`}
                    />
                  </div>
                </ScrollReveal>

                <ScrollReveal
                  variant={isImageLeft ? revealVariants.slideRight : revealVariants.slideLeft}
                  delay={0.08}
                  className={`lg:col-span-7 ${isImageLeft ? 'lg:order-2' : 'lg:order-1'}`}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <span className="font-display font-bold text-gold text-xl">
                      {domain.number}
                    </span>
                    <span className="w-8 h-[1px] bg-gold" />
                    <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-steel">
                      Construction Domain
                    </span>
                  </div>

                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-navy mb-4">
                    {domain.title}
                  </h3>
                  <p className="text-steel text-base lg:text-lg leading-relaxed mb-6 max-w-2xl">
                    {domain.summary}
                  </p>

                  <Link
                    to={`/services/${domain.slug}`}
                    className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-navy hover:text-gold transition-colors group"
                  >
                    <span>Explore {domain.title}</span>
                    <ArrowRight
                      size={13}
                      className="group-hover:translate-x-0.5 transition-transform"
                    />
                  </Link>
                </ScrollReveal>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

// ─── SECTION 5 — HISTORICAL WORK REFERENCES (MINIMAL NAVY BAND) ───────────────
function HistoricalWorkReferencesSection() {
  return (
    <section className="py-20 lg:py-28 bg-navy text-white relative overflow-hidden">
      <div
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, rgb(var(--color-white-rgb) / 0.5) 1px, transparent 0)`,
          backgroundSize: '28px 28px',
        }}
      />

      <div className="container-site relative z-10">
        <div className="max-w-3xl">
          <ScrollReveal>
            <p className="section-label">{HISTORICAL_WORK_SUMMARY.eyebrow}</p>
            <h2 className="section-title-white mb-5">
              {HISTORICAL_WORK_SUMMARY.heading}
            </h2>
            <div className="divider-gold mb-7" />
            <p className="text-white/75 text-base lg:text-xl leading-relaxed mb-9">
              {HISTORICAL_WORK_SUMMARY.description}
            </p>

            <Link to={ROUTES.PROJECTS} className="btn-primary group">
              Explore Our Projects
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

// ─── SECTION 6 — COMPANY APPROACH ─────────────────────────────────────────────
function CompanyApproachSection() {
  return (
    <section className="page-section border-b border-steel/20 overflow-hidden">
      <div className="container-site">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-end mb-14">
          <ScrollReveal className="lg:col-span-7">
            <p className="section-label">Guiding Principles</p>
            <h2 className="section-title mb-4">Experience Guided by Purpose.</h2>
            <div className="divider-gold" />
          </ScrollReveal>

          <ScrollReveal delay={0.1} className="lg:col-span-5">
            <p className="section-body">
              General construction work principles that shape how assignments are organized from initial review to completion.
            </p>
          </ScrollReveal>
        </div>

        {/* Four Editorial Content Blocks */}
        <div className="grid grid-cols-1 md:grid-cols-2 border-t border-l border-steel/25">
          {EXPERIENCE_APPROACH_PRINCIPLES.map((block, index) => {
            const Icon = APPROACH_ICONS[block.icon] || Compass
            return (
              <ScrollReveal
                key={block.number}
                delay={index * 0.08}
                className="p-8 lg:p-10 border-r border-b border-steel/25 bg-white hover:bg-steel/5 transition-colors duration-200"
              >
                <div className="flex items-center justify-between mb-6">
                  <span className="font-display font-bold text-3xl text-gold">
                    {block.number}
                  </span>
                  <div className="w-11 h-11 bg-navy flex items-center justify-center">
                    <Icon size={18} className="text-gold" />
                  </div>
                </div>

                <h3 className="font-display font-bold text-navy text-xl mb-3">
                  {block.title}
                </h3>
                <p className="text-steel text-sm lg:text-base leading-relaxed">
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

// ─── EXPERIENCE PAGE ──────────────────────────────────────────────────────────
export default function Experience() {
  return (
    <>
      {/* SECTION 2 — HERO SECTION */}
      <PageHero
        label="Our Experience"
        title="Experience That Moves Infrastructure Forward."
        subtitle="Discover the journey and construction-related experience of Right Way Commerce Private Limited."
        breadcrumbs={[
          { label: 'Home', path: ROUTES.HOME },
          { label: 'Our Experience', path: ROUTES.EXPERIENCE },
        ]}
        bgImage={EXPERIENCE_HERO_IMAGE.src}
        bgAlt={EXPERIENCE_HERO_IMAGE.alt}
      />

      {/* SECTION 3 — COMPANY JOURNEY */}
      <CompanyJourneySection />

      {/* SECTION 4 — EXPERIENCE HIGHLIGHTS */}
      <ExperienceHighlightsSection />

      {/* SECTION 5 — HISTORICAL WORK REFERENCES */}
      <HistoricalWorkReferencesSection />

      {/* SECTION 6 — COMPANY APPROACH */}
      <CompanyApproachSection />

      {/* SECTION 7 — CLOSING SECTION */}
      <CTASection
        title="Looking Ahead. Building Forward."
        subtitle="Connect with Right Way Commerce Private Limited to discuss future construction and infrastructure opportunities."
        primaryLabel="Explore Our Services"
        primaryPath={ROUTES.SERVICES}
        secondaryLabel="Contact Us"
        secondaryPath={ROUTES.CONTACT}
        dark={false}
      />
    </>
  )
}
