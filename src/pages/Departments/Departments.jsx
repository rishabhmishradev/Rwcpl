import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, CheckSquare, Compass, FolderOpen, GitMerge, HardHat } from 'lucide-react'
import PageHero from '../../components/common/PageHero'
import CTASection from '../../components/common/CTASection'
import ScrollReveal from '../../components/common/ScrollReveal'
import DepartmentShowcaseItem from '../../components/departments/DepartmentShowcaseItem'
import { ROUTES } from '../../routes/routeConfig'
import { SERVICES_LIST } from '../../data/servicesData'
import {
  DEPARTMENTS_HERO_IMAGE,
  DEPARTMENTS_INTRO,
  VERIFIED_DEPARTMENTS,
  DEPARTMENTS_EMPTY_STATE,
  WORK_PRINCIPLES,
} from '../../data/departmentsData'

const PRINCIPLE_ICONS = {
  Compass,
  GitMerge,
  HardHat,
  CheckSquare,
}

// ─── SECTION 3 — DEPARTMENTS INTRODUCTION ─────────────────────────────────────
function OrganizationalIntroSection() {
  return (
    <section className="page-section border-b border-steel/20">
      <div className="container-site">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <ScrollReveal className="lg:col-span-5">
            <p className="section-label">{DEPARTMENTS_INTRO.eyebrow}</p>
            <h2 className="section-title mb-4">{DEPARTMENTS_INTRO.heading}</h2>
            <div className="divider-gold" />
          </ScrollReveal>

          <ScrollReveal delay={0.1} className="lg:col-span-7 space-y-5">
            {DEPARTMENTS_INTRO.paragraphs.map((text, idx) => (
              <p key={idx} className="section-body">
                {text}
              </p>
            ))}
          </ScrollReveal>
        </div>
      </div>
    </section>
  )
}

// ─── SECTION 4 — DEPARTMENT SHOWCASE ──────────────────────────────────────────
function DepartmentShowcaseSection() {
  const hasVerifiedDepartments =
    Array.isArray(VERIFIED_DEPARTMENTS) && VERIFIED_DEPARTMENTS.length > 0

  return (
    <section className="page-section-alt border-b border-steel/20">
      <div className="container-site">
        {hasVerifiedDepartments ? (
          <div>
            <ScrollReveal className="max-w-2xl mb-6">
              <p className="section-label">Verified Divisions</p>
              <h2 className="section-title mb-4">Company Departments</h2>
              <div className="divider-gold" />
            </ScrollReveal>

            <div>
              {VERIFIED_DEPARTMENTS.map((dept, index) => (
                <DepartmentShowcaseItem
                  key={dept.id}
                  department={dept}
                  index={index}
                />
              ))}
            </div>
          </div>
        ) : (
          <ScrollReveal>
            <div className="bg-white border border-steel/25 border-t-[3px] border-t-gold px-6 py-16 sm:px-12 lg:py-24 text-center max-w-3xl mx-auto">
              <div className="w-16 h-16 bg-navy flex items-center justify-center mx-auto mb-7">
                <FolderOpen size={26} className="text-gold" />
              </div>

              <p className="section-label">{DEPARTMENTS_EMPTY_STATE.eyebrow}</p>
              <h2 className="font-display font-bold text-navy text-2xl sm:text-3xl mb-4">
                {DEPARTMENTS_EMPTY_STATE.heading}
              </h2>
              <p className="text-steel text-sm sm:text-base leading-relaxed max-w-xl mx-auto mb-8">
                {DEPARTMENTS_EMPTY_STATE.description}
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link to={ROUTES.SERVICES} className="btn-primary">
                  Explore Our Services
                  <ArrowRight size={14} />
                </Link>
                <Link to={ROUTES.CONTACT} className="btn-secondary">
                  Contact Us
                </Link>
              </div>
            </div>
          </ScrollReveal>
        )}
      </div>
    </section>
  )
}

// ─── SECTION 5 — WORK COORDINATION SECTION ────────────────────────────────────
function WorkCoordinationSection() {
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
            <p className="section-label">Work Principles</p>
            <h2 className="section-title-white mb-4">
              Working Together Towards Better Infrastructure
            </h2>
            <div className="divider-gold" />
          </ScrollReveal>

          <ScrollReveal delay={0.1} className="lg:col-span-5">
            <p className="text-white/70 text-base leading-relaxed">
              Four core operational principles guide coordination across every construction and infrastructure assignment.
            </p>
          </ScrollReveal>
        </div>

        {/* Conceptual Editorial Matrix */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-white/15">
          {WORK_PRINCIPLES.map((principle, idx) => {
            const Icon = PRINCIPLE_ICONS[principle.icon] || Compass
            return (
              <ScrollReveal
                key={principle.number}
                delay={idx * 0.08}
                className="p-8 lg:p-9 border-r border-b border-white/15 bg-navy hover:bg-black/20 transition-colors duration-200"
              >
                <div className="flex items-center justify-between mb-7">
                  <span className="font-display font-bold text-2xl text-gold">
                    {principle.number}
                  </span>
                  <div className="w-10 h-10 border border-gold/50 flex items-center justify-center">
                    <Icon size={18} className="text-gold" />
                  </div>
                </div>

                <h3 className="font-display font-bold text-white text-xl mb-3">
                  {principle.title}
                </h3>
                <p className="text-white/70 text-sm leading-relaxed">
                  {principle.description}
                </p>
              </ScrollReveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}

// ─── SECTION 6 — RELATED SERVICES ─────────────────────────────────────────────
function RelatedServicesSection() {
  return (
    <section className="page-section border-b border-steel/20">
      <div className="container-site">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-end mb-12">
          <ScrollReveal className="lg:col-span-7">
            <p className="section-label">Service Capabilities</p>
            <h2 className="section-title mb-4">Related Services</h2>
            <div className="divider-gold" />
          </ScrollReveal>

          <ScrollReveal delay={0.1} className="lg:col-span-5">
            <p className="section-body">
              Explore the construction and engineering service areas delivered by Right Way Commerce Private Limited.
            </p>
          </ScrollReveal>
        </div>

        <ScrollReveal delay={0.12}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-l border-steel/25">
            {SERVICES_LIST.map((service) => (
              <Link
                key={service.id}
                to={`/services/${service.slug}`}
                className="group p-7 lg:p-8 border-r border-b border-steel/25 bg-white hover:bg-steel/10 transition-colors duration-200 flex flex-col justify-between gap-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <span className="font-display font-bold text-lg text-gold">
                      {service.number}
                    </span>
                    <ArrowUpRight
                      size={16}
                      className="text-steel group-hover:text-navy group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
                    />
                  </div>
                  <h3 className="font-display font-bold text-navy text-xl mb-2.5 group-hover:text-gold transition-colors">
                    {service.title}
                  </h3>
                  <p className="text-steel text-sm leading-relaxed">
                    {service.shortDesc}
                  </p>
                </div>

                <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-navy group-hover:text-gold transition-colors">
                  View Service
                  <ArrowRight size={13} />
                </span>
              </Link>
            ))}
          </div>
        </ScrollReveal>
      </div>
    </section>
  )
}

// ─── DEPARTMENTS PAGE ─────────────────────────────────────────────────────────
export default function Departments() {
  return (
    <>
      {/* SECTION 2 — HERO SECTION */}
      <PageHero
        label="Our Departments"
        title="Organized Expertise. United Purpose."
        subtitle="Explore the different areas of work and organizational capabilities of Right Way Commerce Private Limited."
        breadcrumbs={[
          { label: 'Home', path: ROUTES.HOME },
          { label: 'Departments', path: ROUTES.DEPARTMENTS },
        ]}
        bgImage={DEPARTMENTS_HERO_IMAGE.src}
        bgAlt={DEPARTMENTS_HERO_IMAGE.alt}
      />

      {/* SECTION 3 — DEPARTMENTS INTRODUCTION */}
      <OrganizationalIntroSection />

      {/* SECTION 4 — DEPARTMENT SHOWCASE */}
      <DepartmentShowcaseSection />

      {/* SECTION 5 — WORK COORDINATION SECTION */}
      <WorkCoordinationSection />

      {/* SECTION 6 — RELATED SERVICES */}
      <RelatedServicesSection />

      {/* SECTION 7 — CTA SECTION */}
      <CTASection
        title="Let's Build Together."
        subtitle="Connect with Right Way Commerce Private Limited for construction and infrastructure enquiries."
        primaryLabel="Explore Our Services"
        primaryPath={ROUTES.SERVICES}
        secondaryLabel="Contact Us"
        secondaryPath={ROUTES.CONTACT}
        dark={false}
      />
    </>
  )
}
