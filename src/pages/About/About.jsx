import { Compass, HardHat, Layers, CheckSquare, Building2, Calendar, MapPin, User } from 'lucide-react'
import PageHero from '../../components/common/PageHero'
import CTASection from '../../components/common/CTASection'
import ScrollReveal, { revealVariants } from '../../components/common/ScrollReveal'
import { ROUTES } from '../../routes/routeConfig'
import { COMPANY } from '../../data/company'
import {
  ABOUT_IMAGES,
  CORPORATE_FACTS,
  JOURNEY_MILESTONES,
  VISION_MISSION,
  APPROACH_BLOCKS,
  LEADERSHIP_MEMBERS,
} from '../../data/aboutData'

const APPROACH_ICONS = {
  Compass,
  HardHat,
  Layers,
  CheckSquare,
}

// ─── SECTION 2 — COMPANY OVERVIEW ─────────────────────────────────────────────
function OverviewSection() {
  return (
    <section className="page-section overflow-hidden">
      <div className="container-site">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">

          {/* Left Column — Construction Photograph */}
          <ScrollReveal variant={revealVariants.slideLeft} className="lg:col-span-5">
            <div className="relative">
              <div className="relative aspect-[4/5] overflow-hidden bg-navy">
                <img
                  src={ABOUT_IMAGES.overview.src}
                  alt={ABOUT_IMAGES.overview.alt}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
                <div className="absolute top-0 left-0 w-1.5 h-full bg-gold" />
              </div>

              {/* Incorporation Marker */}
              <div className="bg-navy text-white px-6 py-5 border-t-2 border-gold flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold block">
                    Incorporated
                  </span>
                  <span className="font-display font-bold text-lg text-white">
                    {COMPANY.incorporationDate}
                  </span>
                </div>
                <Building2 size={22} className="text-gold shrink-0" />
              </div>
            </div>
          </ScrollReveal>

          {/* Right Column — Editorial Overview & Corporate Ledger */}
          <ScrollReveal variant={revealVariants.slideRight} delay={0.1} className="lg:col-span-7">
            <p className="section-label">Company Overview</p>
            <h2 className="section-title mb-5">Who We Are</h2>
            <div className="divider-gold mb-7" />

            <div className="space-y-5 mb-10">
              <p className="section-body">
                {COMPANY.legalName} is a {COMPANY.companyType} incorporated on {COMPANY.incorporationDate} and headquartered in {COMPANY.location}. Operating under the leadership of Director {COMPANY.director}, the company is engaged in construction and infrastructure development.
              </p>
              <p className="section-body">
                Our operational scope encompasses civil construction, road construction, R.C.C. bridge construction, plain cement concrete (P.C.C.) works, construction management, and architectural planning. Across public and civil works in Jharkhand, we focus on structured planning, technical adherence, and accountable execution.
              </p>
            </div>

            {/* Verified Corporate Ledger — clean architectural rows */}
            <div className="border-t border-navy/20">
              {CORPORATE_FACTS.map((fact) => (
                <div
                  key={fact.label}
                  className="py-4 border-b border-steel/25 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-6"
                >
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-steel shrink-0">
                    {fact.label}
                  </span>
                  <span className="text-sm sm:text-base font-semibold text-navy sm:text-right">
                    {fact.value}
                  </span>
                </div>
              ))}
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  )
}

// ─── SECTION 3 — OUR JOURNEY ──────────────────────────────────────────────────
function JourneySection() {
  return (
    <section className="page-section-alt overflow-hidden border-y border-steel/15">
      <div className="container-site">
        <ScrollReveal className="max-w-2xl mb-14">
          <p className="section-label">Milestones</p>
          <h2 className="section-title mb-4">Our Journey</h2>
          <div className="divider-gold mb-5" />
          <p className="section-body">
            Key documented milestones in the establishment and infrastructure work of Right Way Commerce Private Limited.
          </p>
        </ScrollReveal>

        {/* Visual Timeline */}
        <div className="relative">
          {/* Vertical connector on mobile / Horizontal top bar on desktop */}
          <div className="hidden lg:block absolute top-6 left-0 right-0 h-[2px] bg-steel/25" />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12">
            {JOURNEY_MILESTONES.map((milestone, index) => (
              <ScrollReveal key={milestone.period} delay={index * 0.12}>
                <div className="relative pt-0 lg:pt-12">
                  {/* Timeline Node */}
                  <div className="hidden lg:flex items-center justify-center w-12 h-12 bg-navy border-2 border-gold absolute top-0 left-0">
                    <Calendar size={18} className="text-gold" />
                  </div>

                  {/* Editorial Block */}
                  <div className="bg-white border border-steel/20 border-t-[3px] border-t-gold p-8 lg:p-10 h-full">
                    <div className="flex items-center justify-between gap-4 mb-4">
                      <span className="font-display font-bold text-3xl lg:text-4xl text-navy">
                        {milestone.period}
                      </span>
                      <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold bg-navy px-3 py-1.5">
                        {milestone.tag}
                      </span>
                    </div>

                    <h3 className="font-display font-bold text-navy text-lg lg:text-xl mb-3 leading-snug">
                      {milestone.title}
                    </h3>
                    <p className="text-steel text-sm lg:text-base leading-relaxed mb-6">
                      {milestone.summary}
                    </p>

                    <ul className="space-y-3 pt-5 border-t border-steel/20">
                      {milestone.details.map((detail) => (
                        <li key={detail} className="flex items-start gap-3 text-sm text-navy/90 leading-relaxed">
                          <span className="w-1.5 h-1.5 bg-gold mt-2 shrink-0" />
                          <span>{detail}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

// ─── SECTION 4 — VISION & MISSION (Two Visually Distinct Sections) ────────────
function VisionSection() {
  const { vision } = VISION_MISSION
  return (
    <section className="py-20 lg:py-28 bg-navy text-white relative overflow-hidden">
      {/* Subtle architectural grid */}
      <div
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, rgb(var(--color-white-rgb) / 0.5) 1px, transparent 0)`,
          backgroundSize: '28px 28px',
        }}
      />

      <div className="container-site relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-start">
          <ScrollReveal className="lg:col-span-4">
            <p className="section-label">Direction</p>
            <h2 className="section-title-white">{vision.label}</h2>
            <div className="divider-gold mt-5" />
          </ScrollReveal>

          <ScrollReveal delay={0.12} className="lg:col-span-8">
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-gold leading-snug mb-5">
              {vision.title}
            </h3>
            <p className="text-white/80 text-base lg:text-xl leading-relaxed max-w-3xl">
              {vision.statement}
            </p>
          </ScrollReveal>
        </div>
      </div>
    </section>
  )
}

function MissionSection() {
  const { mission } = VISION_MISSION
  return (
    <section className="py-20 lg:py-28 bg-white border-b border-steel/20 overflow-hidden">
      <div className="container-site">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-start">
          <ScrollReveal delay={0.1} className="lg:col-span-8 order-2 lg:order-1">
            <div className="border-l-[3px] border-gold pl-6 lg:pl-10">
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-navy leading-snug mb-5">
                {mission.title}
              </h3>
              <p className="text-steel text-base lg:text-xl leading-relaxed max-w-3xl">
                {mission.statement}
              </p>
            </div>
          </ScrollReveal>

          <ScrollReveal className="lg:col-span-4 order-1 lg:order-2 lg:text-right">
            <p className="section-label">Commitment</p>
            <h2 className="section-title">{mission.label}</h2>
            <div className="divider-gold mt-5 lg:ml-auto" />
          </ScrollReveal>
        </div>
      </div>
    </section>
  )
}

// ─── SECTION 5 — OUR APPROACH ─────────────────────────────────────────────────
function ApproachSection() {
  return (
    <section className="page-section-alt overflow-hidden">
      <div className="container-site">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">

          {/* Left Sticky Editorial Column + Image */}
          <ScrollReveal variant={revealVariants.slideLeft} className="lg:col-span-5">
            <p className="section-label">Methodology</p>
            <h2 className="section-title mb-5">How We Approach Our Work</h2>
            <div className="divider-gold mb-6" />
            <p className="section-body mb-8">
              Our construction workflow follows a disciplined sequence from technical review and site readiness to on-site execution and final handover.
            </p>

            <div className="relative aspect-[4/3] overflow-hidden border border-steel/20 bg-navy">
              <img
                src={ABOUT_IMAGES.approach.src}
                alt={ABOUT_IMAGES.approach.alt}
                className="w-full h-full object-cover"
                loading="lazy"
              />
              <div className="absolute bottom-0 left-0 right-0 bg-navy/90 px-5 py-3.5 border-t border-gold/60">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
                  Structured Civil &amp; Infrastructure Execution
                </p>
              </div>
            </div>
          </ScrollReveal>

          {/* Right Column — 4 Editorial Blocks */}
          <div className="lg:col-span-7 divide-y divide-steel/25 border-y border-steel/25 bg-white">
            {APPROACH_BLOCKS.map((block, index) => {
              const Icon = APPROACH_ICONS[block.icon] || Compass
              return (
                <ScrollReveal key={block.number} delay={index * 0.08}>
                  <div className="p-7 lg:p-9 flex flex-col sm:flex-row items-start gap-6 group hover:bg-steel/5 transition-colors duration-200">
                    <div className="flex items-center gap-4 shrink-0">
                      <span className="font-display font-bold text-2xl text-gold w-9">
                        {block.number}
                      </span>
                      <div className="w-11 h-11 bg-navy flex items-center justify-center group-hover:bg-gold transition-colors duration-200">
                        <Icon size={18} className="text-gold group-hover:text-navy transition-colors duration-200" />
                      </div>
                    </div>

                    <div>
                      <h3 className="font-display font-bold text-navy text-lg mb-2">
                        {block.title}
                      </h3>
                      <p className="text-steel text-sm lg:text-base leading-relaxed">
                        {block.description}
                      </p>
                    </div>
                  </div>
                </ScrollReveal>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

// ─── SECTION 6 — LEADERSHIP ───────────────────────────────────────────────────
function LeadershipSection() {
  return (
    <section className="page-section overflow-hidden">
      <div className="container-site">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">

          {/* Left Heading */}
          <ScrollReveal className="lg:col-span-4">
            <p className="section-label">Governance</p>
            <h2 className="section-title mb-5">Leadership</h2>
            <div className="divider-gold mb-6" />
            <p className="section-body">
              Corporate direction and oversight of Right Way Commerce Private Limited.
            </p>
          </ScrollReveal>

          {/* Right Leadership Roster — scalable for future approved content */}
          <div className="lg:col-span-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              {LEADERSHIP_MEMBERS.map((member, index) => (
                <ScrollReveal key={member.id} delay={index * 0.1}>
                  <div className="border border-steel/25 bg-white">
                    {/* Portrait / fallback container */}
                    <div
                      className={`aspect-square bg-navy relative border-b-2 border-gold overflow-hidden ${
                        member.image ? '' : 'flex flex-col items-center justify-center p-8'
                      }`}
                    >
                      {member.image ? (
                        <img
                          src={member.image}
                          alt={member.name}
                          className="w-full h-full object-cover object-top"
                        />
                      ) : (
                        <>
                          <div className="w-16 h-16 border border-gold/60 flex items-center justify-center mb-3">
                            <User size={28} className="text-gold" />
                          </div>
                          <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-white/50">
                            {COMPANY.shortName} Leadership
                          </span>
                        </>
                      )}
                    </div>

                    {/* Verified Name & Role */}
                    <div className="p-7">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold mb-2">
                        {member.role}
                      </p>
                      <h3 className="font-display font-bold text-navy text-2xl">
                        {member.name}
                      </h3>
                      <div className="mt-4 pt-4 border-t border-steel/20 flex items-center gap-2 text-xs text-steel">
                        <MapPin size={13} className="text-gold shrink-0" />
                        <span>{COMPANY.legalName}</span>
                      </div>
                      {member.bio && (
                        <p className="text-steel text-sm leading-relaxed mt-4">{member.bio}</p>
                      )}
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

// ─── ABOUT PAGE ───────────────────────────────────────────────────────────────
export default function About() {
  return (
    <>
      {/* SECTION 1 — PAGE HERO */}
      <PageHero
        label="About Right Way"
        title="Building a Legacy Through Infrastructure."
        subtitle="Discover the company, its journey and its commitment to construction and infrastructure development."
        bgImage={ABOUT_IMAGES.hero.src}
        bgAlt={ABOUT_IMAGES.hero.alt}
      />

      {/* SECTION 2 — COMPANY OVERVIEW */}
      <OverviewSection />

      {/* SECTION 3 — OUR JOURNEY */}
      <JourneySection />

      {/* SECTION 4 — VISION & MISSION */}
      <VisionSection />
      <MissionSection />

      {/* SECTION 5 — OUR APPROACH */}
      <ApproachSection />

      {/* SECTION 6 — LEADERSHIP */}
      <LeadershipSection />

      {/* SECTION 7 — CTA */}
      <CTASection
        title="Let's Build the Future Together."
        subtitle="Connect with Right Way Commerce Private Limited to explore construction and infrastructure opportunities."
        primaryLabel="Explore Our Services"
        primaryPath={ROUTES.SERVICES}
        secondaryLabel="Contact Us"
        secondaryPath={ROUTES.CONTACT}
        dark={true}
      />
    </>
  )
}
