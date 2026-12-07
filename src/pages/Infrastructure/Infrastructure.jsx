import { Link } from 'react-router-dom'
import { ArrowRight, CheckSquare, ClipboardList, Compass, HardHat } from 'lucide-react'
import PageHero from '../../components/common/PageHero'
import CTASection from '../../components/common/CTASection'
import ScrollReveal, { revealVariants } from '../../components/common/ScrollReveal'
import { ROUTES } from '../../routes/routeConfig'
import { COMPANY } from '../../data/company'
import {
  INFRASTRUCTURE_HERO_IMAGE,
  INFRASTRUCTURE_OVERVIEW_IMAGE,
  INFRASTRUCTURE_INTRO,
  CAPABILITY_SECTIONS,
  WORK_PROCESS_STAGES,
  PROJECT_PREVIEW_CONTENT,
} from '../../data/infrastructureData'

const PROCESS_ICONS = {
  Compass,
  ClipboardList,
  HardHat,
  CheckSquare,
}

// ─── SECTION 3 — INTRODUCTION ─────────────────────────────────────────────────
function IntroductionSection() {
  return (
    <section className="page-section border-b border-steel/20 overflow-hidden">
      <div className="container-site">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <ScrollReveal variant={revealVariants.slideLeft} className="lg:col-span-6">
            <p className="section-label">{INFRASTRUCTURE_INTRO.eyebrow}</p>
            <h2 className="section-title mb-5">{INFRASTRUCTURE_INTRO.heading}</h2>
            <div className="divider-gold mb-7" />

            <div className="space-y-5 mb-8">
              {INFRASTRUCTURE_INTRO.paragraphs.map((text, idx) => (
                <p key={idx} className="section-body">
                  {text}
                </p>
              ))}
            </div>

            <Link to={ROUTES.SERVICES} className="btn-secondary group">
              Explore Services
              <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </ScrollReveal>

          <ScrollReveal variant={revealVariants.slideRight} delay={0.1} className="lg:col-span-6">
            <div className="relative aspect-[4/3] overflow-hidden bg-navy border border-steel/20">
              <img
                src={INFRASTRUCTURE_OVERVIEW_IMAGE.src}
                alt={INFRASTRUCTURE_OVERVIEW_IMAGE.alt}
                className="w-full h-full object-cover"
                loading="lazy"
              />
              <div className="absolute top-0 left-0 w-1.5 h-full bg-gold" />
              <div className="absolute bottom-0 left-0 right-0 bg-navy/90 px-6 py-4 border-t border-gold/60">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
                  {COMPANY.legalName} · {COMPANY.fullAddress}
                </p>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  )
}

// ─── SECTION 4 — SIX ALTERNATING CAPABILITY SECTIONS ──────────────────────────
function CapabilitySectionRow({ capability, index }) {
  const isImageLeft = index % 2 === 0
  const bgClass = index % 2 === 0 ? 'bg-steel/10' : 'bg-white'

  return (
    <section
      id={capability.id}
      className={`py-16 lg:py-24 ${bgClass} border-b border-steel/15 overflow-hidden`}
    >
      <div className="container-site">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">

          {/* Image Column */}
          <ScrollReveal
            variant={isImageLeft ? revealVariants.slideLeft : revealVariants.slideRight}
            className={`lg:col-span-6 ${isImageLeft ? 'lg:order-1' : 'lg:order-2'}`}
          >
            <div className="relative aspect-[16/11] overflow-hidden bg-navy border border-steel/20 group">
              <img
                src={capability.image.src}
                alt={capability.image.alt}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                loading="lazy"
              />
              <div
                className={`absolute top-0 bottom-0 w-1.5 bg-gold ${
                  isImageLeft ? 'left-0' : 'right-0'
                }`}
              />
              <div className="absolute bottom-0 left-0 bg-navy px-5 py-3 border-t border-r border-gold/60">
                <span className="font-display font-bold text-gold text-sm tracking-widest">
                  {capability.number}
                </span>
              </div>
            </div>
          </ScrollReveal>

          {/* Content Column */}
          <ScrollReveal
            variant={isImageLeft ? revealVariants.slideRight : revealVariants.slideLeft}
            delay={0.08}
            className={`lg:col-span-6 ${isImageLeft ? 'lg:order-2' : 'lg:order-1'}`}
          >
            <div className="flex items-center gap-3 mb-4">
              <span className="font-display font-bold text-gold text-xl">
                {capability.number}
              </span>
              <span className="w-8 h-[1px] bg-gold" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-steel">
                Capability Area
              </span>
            </div>

            <h3 className="font-display text-3xl lg:text-4xl font-bold text-navy leading-tight mb-5">
              {capability.title}
            </h3>

            <p className="text-steel text-base lg:text-lg leading-relaxed mb-6">
              {capability.description}
            </p>

            <ul className="space-y-2.5 mb-8 pt-5 border-t border-steel/25">
              {capability.focusPoints.map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm text-navy/90">
                  <span className="w-1.5 h-1.5 bg-gold mt-2 shrink-0" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <Link
              to={`/services/${capability.serviceSlug}`}
              className="btn-secondary group"
            >
              View Related Service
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

// ─── SECTION 5 — WORK PROCESS ─────────────────────────────────────────────────
function WorkProcessSection() {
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
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-end mb-14">
          <ScrollReveal className="lg:col-span-7">
            <p className="section-label">General Construction Workflow</p>
            <h2 className="section-title-white mb-4">From Planning to Execution.</h2>
            <div className="divider-gold" />
          </ScrollReveal>

          <ScrollReveal delay={0.1} className="lg:col-span-5">
            <p className="text-white/70 text-base leading-relaxed">
              An overview of the standard four-stage workflow followed across construction and infrastructure assignments.
            </p>
          </ScrollReveal>
        </div>

        {/* 4-Stage Process Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-white/15">
          {WORK_PROCESS_STAGES.map((stage, idx) => {
            const Icon = PROCESS_ICONS[stage.icon] || Compass
            return (
              <ScrollReveal
                key={stage.step}
                delay={idx * 0.08}
                className="p-8 lg:p-9 border-r border-b border-white/15 bg-navy hover:bg-black/20 transition-colors duration-200 relative"
              >
                <div className="flex items-center justify-between mb-7">
                  <span className="font-display font-bold text-3xl text-gold">
                    {stage.step}
                  </span>
                  <div className="w-10 h-10 border border-gold/50 flex items-center justify-center">
                    <Icon size={18} className="text-gold" />
                  </div>
                </div>

                <h3 className="font-display font-bold text-white text-xl mb-3">
                  {stage.title}
                </h3>
                <p className="text-white/70 text-sm leading-relaxed">
                  {stage.description}
                </p>
              </ScrollReveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}

// ─── SECTION 6 — PROJECT EXPERIENCE PREVIEW ───────────────────────────────────
function ProjectExperiencePreviewSection() {
  return (
    <section className="page-section border-b border-steel/20 overflow-hidden">
      <div className="container-site">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <ScrollReveal variant={revealVariants.slideLeft} className="lg:col-span-6">
            <div className="relative aspect-[16/10] overflow-hidden bg-navy border border-steel/20">
              <img
                src={PROJECT_PREVIEW_CONTENT.image.src}
                alt={PROJECT_PREVIEW_CONTENT.image.alt}
                className="w-full h-full object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy/60 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold block">
                  Project Portfolio
                </span>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal variant={revealVariants.slideRight} delay={0.08} className="lg:col-span-6">
            <p className="section-label">{PROJECT_PREVIEW_CONTENT.eyebrow}</p>
            <h2 className="section-title mb-5">{PROJECT_PREVIEW_CONTENT.heading}</h2>
            <div className="divider-gold mb-7" />
            <p className="section-body mb-8">
              {PROJECT_PREVIEW_CONTENT.description}
            </p>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <Link to={ROUTES.PROJECTS} className="btn-primary group">
                Explore Our Projects
                <ArrowRight
                  size={14}
                  className="group-hover:translate-x-0.5 transition-transform"
                />
              </Link>
              <Link to={ROUTES.EXPERIENCE} className="btn-secondary">
                View Our Experience
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  )
}

// ─── INFRASTRUCTURE & CAPABILITIES PAGE ───────────────────────────────────────
export default function Infrastructure() {
  return (
    <>
      {/* SECTION 2 — HERO SECTION */}
      <PageHero
        label="Infrastructure & Capabilities"
        title="Capabilities That Shape Infrastructure."
        subtitle="Explore the construction-related capabilities and areas of work associated with Right Way Commerce Private Limited."
        breadcrumbs={[
          { label: 'Home', path: ROUTES.HOME },
          { label: 'Infrastructure & Capabilities', path: ROUTES.INFRASTRUCTURE },
        ]}
        bgImage={INFRASTRUCTURE_HERO_IMAGE.src}
        bgAlt={INFRASTRUCTURE_HERO_IMAGE.alt}
      />

      {/* SECTION 3 — INTRODUCTION */}
      <IntroductionSection />

      {/* SECTION 4 — SIX CONSTRUCTION CAPABILITIES */}
      {CAPABILITY_SECTIONS.map((capability, index) => (
        <CapabilitySectionRow
          key={capability.id}
          capability={capability}
          index={index}
        />
      ))}

      {/* SECTION 5 — WORK PROCESS */}
      <WorkProcessSection />

      {/* SECTION 6 — PROJECT EXPERIENCE PREVIEW */}
      <ProjectExperiencePreviewSection />

      {/* SECTION 7 — CTA SECTION */}
      <CTASection
        title="Let's Discuss Your Infrastructure Requirements."
        subtitle="Connect with Right Way Commerce Private Limited to discuss your construction requirements."
        primaryLabel="Explore Services"
        primaryPath={ROUTES.SERVICES}
        secondaryLabel="Contact Us"
        secondaryPath={ROUTES.CONTACT}
        dark={false}
      />
    </>
  )
}
