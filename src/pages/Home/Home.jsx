import { useRef } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Building2,
  BookOpen,
  CheckCircle2,
  MapPin,
  Calendar,
  Tag,
  Clock,
} from 'lucide-react'
import { motion, useInView } from 'framer-motion'
import { ROUTES } from '../../routes/routeConfig'
import CTASection from '../../components/common/CTASection'
import {
  IMAGES,
  EXPERTISE_ITEMS,
  WHY_PILLARS,
  TIMELINE_ITEMS,
} from '../../data/homeData'
import {
  GURUKUL_HOME_CONTENT,
  GURUKUL_IMAGES,
  GURUKUL_INTRO_SESSION,
} from '../../data/gurukulData'
import { COMPANY, PROJECTS_DATA } from '../../data/company'

// ─── Animation Variants ────────────────────────────────────────────────────────
const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1], delay },
  }),
}

const fadeIn = {
  hidden: { opacity: 0 },
  visible: (delay = 0) => ({
    opacity: 1,
    transition: { duration: 0.6, ease: 'easeOut', delay },
  }),
}

const slideLeft = {
  hidden: { opacity: 0, x: -40 },
  visible: (delay = 0) => ({
    opacity: 1,
    x: 0,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1], delay },
  }),
}

const slideRight = {
  hidden: { opacity: 0, x: 40 },
  visible: (delay = 0) => ({
    opacity: 1,
    x: 0,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1], delay },
  }),
}

// ─── Scroll-triggered section wrapper ────────────────────────────────────────
function ScrollReveal({ children, className = '', delay = 0, variant = fadeUp }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px 0px' })
  return (
    <motion.div
      ref={ref}
      variants={variant}
      initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
      custom={delay}
      className={className}
    >
      {children}
    </motion.div>
  )
}

// ─── SECTION 1 — HERO ─────────────────────────────────────────────────────────
function HeroSection() {
  return (
    <section className="relative min-h-screen flex flex-col justify-end overflow-hidden bg-navy">
      {/* Background photo */}
      <div className="absolute inset-0">
        <img
          src={IMAGES.hero.src}
          alt={IMAGES.hero.alt}
          className="w-full h-full object-cover object-center"
          loading="eager"
          fetchpriority="high"
        />
        {/* Multi-layer overlay for legibility */}
        <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/70 to-navy/30" />
        <div className="absolute inset-0 bg-gradient-to-r from-navy/80 via-navy/30 to-transparent" />
      </div>

      {/* Top-right geometric accent */}
      <div className="absolute top-0 right-0 w-64 lg:w-80 h-64 lg:h-80 pointer-events-none opacity-10">
        <div
          className="w-full h-full border-b-[3px] border-l-[3px] border-gold"
          style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 100%)' }}
        />
      </div>

      {/* Content */}
      <div className="container-site relative z-10 pb-20 lg:pb-28 pt-32 lg:pt-40">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end">
          {/* Primary Company Hero Column */}
          <div className="lg:col-span-7">
            {/* Eyebrow */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="flex items-center gap-3 mb-7"
            >
              <div className="w-8 h-[2px] bg-gold flex-shrink-0" />
              <span className="text-gold/90 text-[11px] font-semibold uppercase tracking-[0.3em]">
                Right Way Commerce Private Limited
              </span>
            </motion.div>

            {/* Headline */}
            <h1
              className="font-display font-bold leading-[1.12] tracking-tight mb-8"
              style={{ fontSize: 'clamp(2.35rem, 4.9vw, 4.4rem)' }}
            >
              <span className="block overflow-hidden pb-2">
                <motion.span
                  initial={{ opacity: 0, y: 60 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
                  className="block text-white"
                >
                  Building Roads, Bridges
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-2 -mb-2">
                <motion.span
                  initial={{ opacity: 0, y: 60 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.32 }}
                  className="block text-gold"
                >
                  &amp; Civil Infrastructure.
                </motion.span>
              </span>
            </h1>

            {/* Body */}
            <motion.p
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.5 }}
              className="text-white/60 text-base lg:text-lg leading-relaxed max-w-xl mb-10"
            >
              Delivering road, building, and bridge infrastructure with a commitment to structural quality, reliability, and engineering excellence — {COMPANY.fullAddress}.
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.65 }}
              className="flex flex-col sm:flex-row items-start gap-4"
            >
              <Link to={ROUTES.PROJECTS} className="btn-primary group">
                Explore Our Projects
                <ArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <Link to={ROUTES.ABOUT} className="btn-outline-white group">
                Discover Our Company
              </Link>
            </motion.div>
          </div>

          {/* NIRMAAN GURUKUL Hero Spotlight Card */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.45 }}
            className="lg:col-span-5"
          >
            <div className="bg-navy/90 backdrop-blur-md border border-gold/40 border-t-[3px] border-t-gold p-6 sm:p-8 shadow-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 border border-gold/50 bg-gold/10 mb-4">
                <BookOpen size={12} className="text-gold" />
                <span className="text-gold text-[10px] font-semibold uppercase tracking-[0.22em]">
                  {GURUKUL_HOME_CONTENT.eyebrow}
                </span>
              </div>

              <h2 className="font-display font-bold text-white text-2xl sm:text-3xl tracking-tight mb-1.5">
                {GURUKUL_HOME_CONTENT.heading}
              </h2>
              <p className="text-gold text-xs sm:text-sm font-medium mb-4">
                {GURUKUL_HOME_CONTENT.subheading}
              </p>

              <p className="text-white/75 text-xs sm:text-sm leading-relaxed mb-5">
                Understand government tenders, road, bridge, and building contracting, and the practical challenges of project execution.
              </p>

              <div className="border-t border-b border-white/15 py-3.5 mb-5">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-[11px] uppercase tracking-wider text-white/60 font-medium">
                    Introductory Learning Session
                  </span>
                  <span className="font-display font-bold text-gold text-lg">
                    {GURUKUL_INTRO_SESSION.price}
                  </span>
                </div>
                <p className="text-[11px] text-white/70 italic mt-1">
                  {GURUKUL_INTRO_SESSION.disclosure}
                </p>
              </div>

              <Link
                to={ROUTES.NIRMAAN_GURUKUL}
                className="btn-primary w-full justify-center group"
              >
                {GURUKUL_HOME_CONTENT.ctaLabel}
                <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Bottom gold border */}
      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-gold via-gold/50 to-transparent z-10" />

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.8 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-10"
      >
        <span className="text-white/30 text-[9px] uppercase tracking-[0.3em]">Scroll</span>
        <ChevronDown size={15} className="text-white/30 animate-bounce" />
      </motion.div>
    </section>
  )
}

// ─── SECTION 2 — COMPANY INTRODUCTION ────────────────────────────────────────
function IntroSection() {
  return (
    <section className="page-section overflow-hidden">
      <div className="container-site">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">

          {/* Left — Photograph */}
          <ScrollReveal variant={slideLeft}>
            <div className="relative">
              {/* Main image */}
              <div className="relative overflow-hidden aspect-[4/3]">
                <img
                  src={IMAGES.intro.src}
                  alt={IMAGES.intro.alt}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
                {/* Gold overlay stripe */}
                <div className="absolute top-0 left-0 w-1 h-full bg-gold" />
              </div>

              {/* Floating year badge */}
              <div className="absolute -bottom-5 -right-5 lg:-bottom-7 lg:-right-7 w-24 h-24 lg:w-28 lg:h-28 bg-navy flex flex-col items-center justify-center shadow-2xl">
                <span className="text-gold font-display font-bold text-2xl lg:text-3xl leading-none">
                  2010
                </span>
                <span className="text-white/50 text-[8px] uppercase tracking-[0.2em] mt-1">
                  Incorporated
                </span>
              </div>
            </div>
          </ScrollReveal>

          {/* Right — Content */}
          <ScrollReveal variant={slideRight} delay={0.1}>
            <p className="section-label">Who We Are</p>
            <h2 className="font-display font-bold text-navy leading-tight mb-5"
              style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.75rem)' }}
            >
              A Commitment to Building Better.
            </h2>
            <div className="divider-gold mb-7" />
            <p className="section-body mb-5">
              Right Way Commerce Private Limited is an established construction and infrastructure company incorporated in 2010, located at {COMPANY.fullAddress}. We are built on a foundation of engineering integrity, professional execution, and long-term commitment to quality.
            </p>
            <p className="section-body mb-8">
              From bridge construction over rivers to concrete road works across Jharkhand's rural regions, our work directly contributes to community connectivity and infrastructure development.
            </p>

            {/* Trust marks */}
            <ul className="space-y-3 mb-10">
              {[
                'Incorporated in 2010 — over a decade of operations',
                'Government-tendered project experience',
                COMPANY.fullAddress,
              ].map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm text-steel">
                  <CheckCircle2 size={16} className="text-gold shrink-0 mt-0.5" />
                  {point}
                </li>
              ))}
            </ul>

            <Link to={ROUTES.ABOUT} className="btn-secondary group">
              Learn More About Us
              <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </ScrollReveal>
        </div>
      </div>
    </section>
  )
}

// ─── SECTION 3 — COMPANY AT A GLANCE ─────────────────────────────────────────
const GLANCE_STATS = [
  {
    value: '2010',
    label: 'Year Established',
    sub: 'Incorporated in Jharkhand',
  },
  {
    value: 'Jharkhand',
    label: 'Primary Operations',
    sub: 'Ground Floor, Swami Purnanand Colony, Kamre, Ratu, Ranchi, Jharkhand 835222, India',
  },
  {
    value: 'Govt.',
    label: 'Project Experience',
    sub: 'Government-tendered work',
  },
  {
    value: 'RCC',
    label: 'Specialisation',
    sub: 'Bridges, roads & civil works',
  },
]

function GlanceSection() {
  return (
    <section className="bg-navy py-16 lg:py-20 relative overflow-hidden">
      {/* Dot grid */}
      <div
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, rgb(var(--color-white-rgb) / 0.5) 1px, transparent 0)`,
          backgroundSize: '28px 28px',
        }}
      />

      <div className="container-site relative">
        <ScrollReveal className="text-center mb-12">
          <p className="section-label !text-gold">Company at a Glance</p>
          <h2 className="font-display font-bold text-white text-3xl lg:text-4xl">
            Built on a Decade of Experience
          </h2>
        </ScrollReveal>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-white/10">
          {GLANCE_STATS.map((stat, i) => (
            <ScrollReveal key={stat.label} delay={i * 0.08} className="bg-navy p-8 lg:p-10 text-center">
              <div className="font-display font-bold text-gold mb-1"
                style={{ fontSize: 'clamp(1.8rem, 4vw, 3rem)' }}
              >
                {stat.value}
              </div>
              <div className="text-white font-semibold text-sm uppercase tracking-wider mb-1">
                {stat.label}
              </div>
              <div className="text-white/40 text-xs">{stat.sub}</div>
            </ScrollReveal>
          ))}
        </div>

        {/* Note */}
        <ScrollReveal delay={0.3} className="text-center mt-8">
          <p className="text-white/30 text-xs">
            * Additional verified statistics will be added as company data is confirmed.
          </p>
        </ScrollReveal>
      </div>
    </section>
  )
}

// ─── SECTION 4 — OUR EXPERTISE ───────────────────────────────────────────────
function ExpertiseSection() {
  return (
    <section className="page-section-alt overflow-hidden">
      <div className="container-site">
        {/* Header */}
        <ScrollReveal className="max-w-2xl mb-14">
          <p className="section-label">What We Build</p>
          <h2 className="section-title mb-4">Our Areas of Expertise</h2>
          <div className="divider-gold mb-5" />
          <p className="section-body">
            Right Way Commerce Private Limited brings focused capability across construction and infrastructure — from civil structures and concrete roads to bridge engineering and project management.
          </p>
        </ScrollReveal>

        {/* Expertise Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {EXPERTISE_ITEMS.map((item, i) => (
            <ScrollReveal key={item.id} delay={i * 0.07}>
              <Link
                to={`${ROUTES.SERVICES}#${item.slug}`}
                className="group block bg-white overflow-hidden hover:shadow-2xl transition-shadow duration-500"
              >
                {/* Image */}
                <div className="relative overflow-hidden aspect-[16/9]">
                  <img
                    src={item.image.src}
                    alt={item.image.alt}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    loading="lazy"
                  />
                  {/* Dark gradient on hover */}
                  <div className="absolute inset-0 bg-navy/0 group-hover:bg-navy/40 transition-colors duration-500" />
                  {/* Arrow icon */}
                  <div className="absolute top-4 right-4 w-9 h-9 bg-gold flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 -translate-y-2 group-hover:translate-y-0 transform">
                    <ArrowUpRight size={16} className="text-navy" />
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 border-b-2 border-transparent group-hover:border-gold transition-colors duration-300">
                  <h3 className="font-display font-bold text-navy text-base mb-2 group-hover:text-gold transition-colors">
                    {item.label}
                  </h3>
                  <p className="text-steel text-sm leading-relaxed">{item.desc}</p>
                </div>
              </Link>
            </ScrollReveal>
          ))}
        </div>

        {/* CTA */}
        <ScrollReveal delay={0.2} className="mt-12">
          <Link to={ROUTES.SERVICES} className="btn-secondary group">
            View All Services
            <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </ScrollReveal>
      </div>
    </section>
  )
}

// ─── SECTION 5 — FEATURED PROJECTS ───────────────────────────────────────────
function ProjectCard({ project, index }) {
  return (
    <ScrollReveal delay={index * 0.1}>
      <div className="group bg-white border border-steel/20 hover:shadow-xl transition-all duration-400 overflow-hidden">
        {/* Project image or placeholder when awaiting official photographs */}
        <div className="relative aspect-[16/10] bg-steel/10 overflow-hidden">
          {project.image ? (
            <img
              src={project.image}
              alt={project.title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
              <div className="w-14 h-14 bg-navy/10 flex items-center justify-center">
                <Building2 size={24} className="text-navy/40" />
              </div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-steel">
                Photograph Coming Soon
              </span>
            </div>
          )}
          {/* Category tag */}
          <div className="absolute top-4 left-4 bg-navy text-gold text-[10px] font-semibold uppercase tracking-[0.15em] px-3 py-1.5">
            {project.category}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 lg:p-7">
          <h3 className="font-display font-bold text-navy text-base lg:text-lg mb-3 leading-snug group-hover:text-gold transition-colors">
            {project.title}
          </h3>
          <p className="text-steel text-sm leading-relaxed mb-5 line-clamp-2">
            {project.shortDesc}
          </p>

          {/* Meta */}
          <ul className="space-y-2 mb-6">
            {project.client && (
              <li className="flex items-start gap-2 text-xs text-steel">
                <Tag size={12} className="text-gold shrink-0 mt-0.5" />
                <span>{project.client}</span>
              </li>
            )}
            <li className="flex items-center gap-2 text-xs text-steel">
              <MapPin size={12} className="text-gold shrink-0" />
              <span>{project.location}</span>
            </li>
            {project.period && (
              <li className="flex items-center gap-2 text-xs text-steel">
                <Calendar size={12} className="text-gold shrink-0" />
                <span>{project.period}</span>
              </li>
            )}
          </ul>

          <Link
            to={`/projects/${project.slug}`}
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-navy group-hover:text-gold transition-colors"
          >
            View Project
            <ArrowRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </div>
    </ScrollReveal>
  )
}

function FeaturedProjectsSection() {
  const featured = PROJECTS_DATA.filter((p) => p.featured)
  return (
    <section className="page-section bg-navy relative overflow-hidden">
      {/* Dot texture */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, rgb(var(--color-white-rgb) / 0.5) 1px, transparent 0)`,
          backgroundSize: '28px 28px',
        }}
      />

      <div className="container-site relative">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
          <ScrollReveal className="max-w-xl">
            <p className="section-label !text-gold">Our Work</p>
            <h2 className="section-title-white mb-4">Projects That Shape Our Work</h2>
            <div className="divider-gold" />
          </ScrollReveal>
          <ScrollReveal delay={0.15}>
            <p className="text-white/40 text-xs max-w-xs text-right hidden lg:block leading-relaxed">
              Official project photographs and full details will be published as company material is confirmed.
            </p>
          </ScrollReveal>
        </div>

        {/* Project cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featured.map((project, i) => (
            <ProjectCard key={project.id} project={project} index={i} />
          ))}
        </div>

        {/* View all */}
        <ScrollReveal delay={0.25} className="mt-12">
          <Link to={ROUTES.PROJECTS} className="btn-primary group">
            View All Projects
            <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </ScrollReveal>
      </div>
    </section>
  )
}

// ─── SECTION 6 — WHY RIGHT WAY ────────────────────────────────────────────────
function WhySection() {
  return (
    <section className="page-section overflow-hidden">
      <div className="container-site">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">

          {/* Left — content */}
          <div>
            <ScrollReveal>
              <p className="section-label">Our Approach</p>
              <h2 className="section-title mb-4">Why Right Way Commerce?</h2>
              <div className="divider-gold mb-8" />
            </ScrollReveal>

            <div className="space-y-7">
              {WHY_PILLARS.map((pillar, i) => (
                <ScrollReveal key={pillar.number} delay={i * 0.1}>
                  <div className="flex items-start gap-5 group">
                    <div className="shrink-0 w-10 h-10 bg-steel/10 border border-steel/20 flex items-center justify-center group-hover:bg-gold group-hover:border-gold transition-colors duration-300">
                      <span className="font-display font-bold text-xs text-gold group-hover:text-navy transition-colors">
                        {pillar.number}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-navy text-sm mb-1.5">
                        {pillar.title}
                      </h3>
                      <p className="text-steel text-sm leading-relaxed">{pillar.desc}</p>
                    </div>
                  </div>
                </ScrollReveal>
              ))}
            </div>

            <ScrollReveal delay={0.4} className="mt-10">
              <Link to={ROUTES.ABOUT} className="btn-secondary group">
                About the Company
                <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </ScrollReveal>
          </div>

          {/* Right — editorial image */}
          <ScrollReveal variant={slideRight} delay={0.1}>
            <div className="relative">
              <div className="relative overflow-hidden aspect-[3/4] lg:aspect-[4/5]">
                <img
                  src={IMAGES.whyUs.src}
                  alt={IMAGES.whyUs.alt}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy/50 to-transparent" />

                {/* Caption badge */}
                <div className="absolute bottom-6 left-6 right-6 bg-navy/90 backdrop-blur-sm px-5 py-4">
                  <p className="text-gold text-xs font-semibold uppercase tracking-widest mb-1">
                    Right Way Commerce
                  </p>
                  <p className="text-white/70 text-xs leading-relaxed">
                    Construction &amp; Infrastructure · {COMPANY.fullAddress}
                  </p>
                </div>
              </div>

              {/* Gold corner */}
              <div className="absolute -top-4 -right-4 w-20 h-20 border-t-[3px] border-r-[3px] border-gold pointer-events-none" />
              <div className="absolute -bottom-4 -left-4 w-20 h-20 border-b-[3px] border-l-[3px] border-gold pointer-events-none" />
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  )
}

// ─── SECTION 7 — COMPANY EXPERIENCE / TIMELINE ───────────────────────────────
function ExperienceSection() {
  return (
    <section className="page-section-alt overflow-hidden">
      <div className="container-site">
        <ScrollReveal className="max-w-2xl mb-14">
          <p className="section-label">Our Journey</p>
          <h2 className="section-title mb-4">Company Experience</h2>
          <div className="divider-gold mb-5" />
          <p className="section-body">
            From our incorporation in 2010 to the delivery of government-funded infrastructure projects across Jharkhand, Right Way Commerce Private Limited has built a track record grounded in reliable execution.
          </p>
        </ScrollReveal>

        {/* Timeline */}
        <div className="relative">
          {/* Vertical spine — desktop */}
          <div className="hidden lg:block absolute left-[8.5rem] top-0 bottom-0 w-[2px] bg-steel/30" />

          <div className="space-y-10">
            {TIMELINE_ITEMS.map((item, i) => (
              <ScrollReveal key={item.year} delay={i * 0.12}>
                <div className="flex flex-col lg:flex-row gap-6 lg:gap-0 items-start">
                  {/* Year label */}
                  <div className="lg:w-36 shrink-0 flex items-center gap-4 lg:block">
                    <div className="hidden lg:flex w-5 h-5 rounded-full border-2 border-gold bg-white absolute -left-[0.65rem] mt-1 ml-[8.25rem]" />
                    <span className="font-display font-bold text-gold text-xl lg:text-2xl block">
                      {item.year}
                    </span>
                  </div>

                  {/* Content card */}
                  <div className="lg:ml-16 bg-white p-6 lg:p-7 flex-1 border-l-2 border-gold border border-steel/15 group hover:shadow-lg transition-shadow duration-300">
                    <h3 className="font-display font-bold text-navy text-base mb-2">{item.label}</h3>
                    <p className="text-steel text-sm leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>

        {/* CTA */}
        <ScrollReveal delay={0.3} className="mt-14">
          <Link to={ROUTES.EXPERIENCE} className="btn-secondary group">
            Full Company Experience
            <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </ScrollReveal>
      </div>
    </section>
  )
}

// ─── SECTION 8 — NIRMAAN GURUKUL INITIATIVE ──────────────────────────────────
function NirmaanGurukulSection() {
  return (
    <section className="page-section bg-white border-t border-steel/20 overflow-hidden">
      <div className="container-site">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Content Column */}
          <ScrollReveal variant={slideLeft} className="lg:col-span-7">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 border border-gold/50 bg-gold/10 mb-5">
              <BookOpen size={13} className="text-gold" />
              <span className="text-navy text-[11px] font-semibold uppercase tracking-[0.22em]">
                {GURUKUL_HOME_CONTENT.eyebrow}
              </span>
            </div>

            <h2
              className="font-display font-bold text-navy leading-tight mb-2"
              style={{ fontSize: 'clamp(2rem, 3.8vw, 3.25rem)' }}
            >
              {GURUKUL_HOME_CONTENT.heading}
            </h2>
            <p className="font-display font-semibold text-gold text-base sm:text-lg mb-5">
              {GURUKUL_HOME_CONTENT.subheading}
            </p>
            <div className="divider-gold mb-7" />

            <ul className="space-y-3 mb-6">
              {GURUKUL_HOME_CONTENT.questions.map((question) => (
                <li key={question} className="flex items-start gap-3 text-sm lg:text-base text-navy font-medium leading-relaxed">
                  <CheckCircle2 size={16} className="text-gold shrink-0 mt-1" />
                  <span>{question}</span>
                </li>
              ))}
            </ul>

            <p className="section-body mb-6">{GURUKUL_HOME_CONTENT.bodyParagraph}</p>

            <div className="border-l-[3px] border-gold pl-5 py-1 mb-8 space-y-1">
              <p className="text-steel text-sm lg:text-base font-medium">
                {GURUKUL_HOME_CONTENT.closingLines[0]}
              </p>
              <p className="font-display font-bold text-navy text-base lg:text-lg">
                {GURUKUL_HOME_CONTENT.closingLines[1]}
              </p>
            </div>

            <Link to={ROUTES.NIRMAAN_GURUKUL} className="btn-primary group">
              {GURUKUL_HOME_CONTENT.ctaLabel}
              <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </ScrollReveal>

          {/* Editorial Visual Column */}
          <ScrollReveal variant={slideRight} delay={0.12} className="lg:col-span-5">
            <div className="relative">
              <div className="aspect-[4/3] overflow-hidden bg-navy border border-steel/20">
                <img
                  src={GURUKUL_IMAGES.homeFeature.src}
                  alt={GURUKUL_IMAGES.homeFeature.alt}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy/85 via-navy/25 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-gold/50 bg-navy/90">
                  <p className="text-gold text-[11px] font-semibold uppercase tracking-[0.2em] mb-1">
                    {GURUKUL_HOME_CONTENT.heading}
                  </p>
                  <p className="text-white/80 text-xs leading-relaxed">
                    {GURUKUL_HOME_CONTENT.subheading}
                  </p>
                </div>
              </div>
              <div
                className="hidden sm:block absolute -top-3 -right-3 w-16 h-16 border-t-[3px] border-r-[3px] border-gold pointer-events-none"
                aria-hidden="true"
              />
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  )
}

// ─── SECTION 9 — CALL TO ACTION ──────────────────────────────────────────────
function HomeCTASection() {
  return (
    <section className="relative py-20 lg:py-32 bg-navy overflow-hidden">
      {/* Dot texture */}
      <div
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, rgb(var(--color-white-rgb) / 0.4) 1px, transparent 0)`,
          backgroundSize: '28px 28px',
        }}
      />

      {/* Gold geometric */}
      <div className="absolute bottom-0 right-0 w-72 h-72 opacity-5 pointer-events-none">
        <div
          className="w-full h-full bg-gold"
          style={{ clipPath: 'polygon(100% 0, 0 100%, 100% 100%)' }}
        />
      </div>

      <div className="container-site relative z-10">
        <div className="max-w-3xl mx-auto text-center">
          <ScrollReveal>
            <div className="divider-gold mx-auto mb-7" />
            <h2
              className="font-display font-bold text-white leading-tight mb-6"
              style={{ fontSize: 'clamp(2rem, 4vw, 3.25rem)' }}
            >
              Let's Build Something That Matters.
            </h2>
            <p className="text-white/55 text-base lg:text-lg leading-relaxed mb-10 max-w-xl mx-auto">
              Connect with Right Way Commerce Private Limited to discuss your construction and infrastructure requirements.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to={ROUTES.CONTACT} className="btn-outline-white group">
                Contact Us
              </Link>
              <Link to={ROUTES.QUOTE} className="btn-primary group">
                Get a Quote
                <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  )
}

// ─── HOME PAGE ────────────────────────────────────────────────────────────────
export default function Home() {
  return (
    <>
      <HeroSection />
      <IntroSection />
      <GlanceSection />
      <ExpertiseSection />
      <FeaturedProjectsSection />
      <WhySection />
      <ExperienceSection />
      <NirmaanGurukulSection />
      <HomeCTASection />
    </>
  )
}
