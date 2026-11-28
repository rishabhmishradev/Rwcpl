import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, FolderOpen, Layers } from 'lucide-react'
import PageHero from '../../components/common/PageHero'
import CTASection from '../../components/common/CTASection'
import ScrollReveal from '../../components/common/ScrollReveal'
import ProjectCard from '../../components/projects/ProjectCard'
import { ROUTES } from '../../routes/routeConfig'
import {
  PROJECTS_HERO_IMAGE,
  PROJECT_CATEGORIES,
  PROJECT_STATUS_FILTERS,
  PORTFOLIO_INTRO,
  PORTFOLIO_EMPTY_STATE,
  getNormalizedPortfolio,
} from '../../data/projectsData'

const PAGE_SIZE = 9

// ─── INTRODUCTION SECTION ─────────────────────────────────────────────────────
function PortfolioIntroSection() {
  return (
    <section className="page-section border-b border-steel/20">
      <div className="container-site">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <ScrollReveal className="lg:col-span-5">
            <p className="section-label">{PORTFOLIO_INTRO.eyebrow}</p>
            <h2 className="section-title mb-4">{PORTFOLIO_INTRO.heading}</h2>
            <div className="divider-gold" />
          </ScrollReveal>

          <ScrollReveal delay={0.1} className="lg:col-span-7 space-y-5">
            {PORTFOLIO_INTRO.paragraphs.map((text, idx) => (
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

// ─── PROJECT FILTERS + GRID / EMPTY STATE ─────────────────────────────────────
function PortfolioGallerySection() {
  const [activeCategory, setActiveCategory] = useState('All Projects')
  const [activeStatus, setActiveStatus] = useState('All')
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  const allProjects = useMemo(() => getNormalizedPortfolio(), [])

  const categoryCounts = useMemo(() => {
    const counts = { 'All Projects': allProjects.length }
    PROJECT_CATEGORIES.slice(1).forEach((cat) => {
      counts[cat] = allProjects.filter((p) => p.category === cat).length
    })
    return counts
  }, [allProjects])

  const filteredProjects = useMemo(() => {
    return allProjects.filter((project) => {
      const matchesCat =
        activeCategory === 'All Projects' || project.category === activeCategory
      const matchesStatus =
        activeStatus === 'All' || project.status === activeStatus
      return matchesCat && matchesStatus
    })
  }, [allProjects, activeCategory, activeStatus])

  const visibleProjects = filteredProjects.slice(0, visibleCount)
  const hasMore = filteredProjects.length > visibleCount

  const handleResetFilters = () => {
    setActiveCategory('All Projects')
    setActiveStatus('All')
    setVisibleCount(PAGE_SIZE)
  }

  return (
    <section className="page-section-alt">
      <div className="container-site">
        {/* Category & Status Filters */}
        <ScrollReveal>
          <div className="mb-12 pb-6 border-b border-steel/25 flex flex-col gap-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div>
                <p className="section-label mb-1">Filter by Sector</p>
                <h3 className="font-display font-bold text-navy text-xl">
                  Project Categories
                </h3>
              </div>

              <div
                className="flex items-center gap-2"
                role="group"
                aria-label="Filter projects by status"
              >
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-steel mr-2">
                  Status:
                </span>
                {PROJECT_STATUS_FILTERS.map((st) => {
                  const isActive = activeStatus === st
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => {
                        setActiveStatus(st)
                        setVisibleCount(PAGE_SIZE)
                      }}
                      aria-pressed={isActive}
                      className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.14em] border transition-colors ${
                        isActive
                          ? 'bg-gold text-navy border-gold'
                          : 'bg-white text-navy border-steel/30 hover:border-navy'
                      }`}
                    >
                      {st === 'All' ? 'All Status' : st}
                    </button>
                  )
                })}
              </div>
            </div>

            <div
              className="flex flex-wrap gap-2"
              role="group"
              aria-label="Filter projects by category"
            >
              {PROJECT_CATEGORIES.map((category) => {
                const isActive = activeCategory === category
                const count = categoryCounts[category] || 0
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => {
                      setActiveCategory(category)
                      setVisibleCount(PAGE_SIZE)
                    }}
                    aria-pressed={isActive}
                    className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.15em] border transition-colors duration-200 flex items-center gap-2 ${
                      isActive
                        ? 'bg-navy text-white border-navy'
                        : 'bg-white text-navy border-steel/30 hover:border-navy'
                    }`}
                  >
                    <span>{category}</span>
                    {allProjects.length > 0 && (
                      <span
                        className={`text-[10px] px-1.5 py-0.5 ${
                          isActive ? 'bg-gold text-navy' : 'bg-steel/10 text-steel'
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        </ScrollReveal>

        {/* Project Grid or Empty State */}
        {visibleProjects.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {visibleProjects.map((project, idx) => (
                <ScrollReveal key={project.id} delay={(idx % 3) * 0.08}>
                  <ProjectCard project={project} />
                </ScrollReveal>
              ))}
            </div>

            {hasMore && (
              <div className="mt-12 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                  className="btn-secondary"
                >
                  Load More Projects
                  <ArrowRight size={14} />
                </button>
              </div>
            )}
          </>
        ) : (
          <ScrollReveal>
            <div className="bg-white border-x border-b border-steel/25 border-t-[3px] border-t-gold px-6 py-16 sm:px-12 lg:py-24 text-center max-w-3xl mx-auto">
              <div className="w-16 h-16 bg-navy flex items-center justify-center mx-auto mb-7">
                {allProjects.length > 0 ? (
                  <Layers size={26} className="text-gold" />
                ) : (
                  <FolderOpen size={26} className="text-gold" />
                )}
              </div>

              <p className="section-label">Portfolio Status</p>
              <h3 className="font-display font-bold text-navy text-2xl sm:text-3xl mb-4">
                {allProjects.length > 0
                  ? 'No published projects match the selected filters.'
                  : PORTFOLIO_EMPTY_STATE.heading}
              </h3>
              <p className="text-steel text-sm sm:text-base leading-relaxed max-w-xl mx-auto mb-8">
                {allProjects.length > 0
                  ? 'Adjust the category or status filter to view published projects.'
                  : PORTFOLIO_EMPTY_STATE.description}
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                {allProjects.length > 0 ? (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="btn-primary"
                  >
                    Show All Projects
                    <ArrowRight size={14} />
                  </button>
                ) : (
                  <>
                    <Link to={ROUTES.SERVICES} className="btn-primary">
                      Explore Our Services
                      <ArrowRight size={14} />
                    </Link>
                    <Link to={ROUTES.CONTACT} className="btn-secondary">
                      Contact Us
                    </Link>
                  </>
                )}
              </div>
            </div>
          </ScrollReveal>
        )}
      </div>
    </section>
  )
}

// ─── PROJECTS PAGE ────────────────────────────────────────────────────────────
export default function Projects() {
  return (
    <>
      <PageHero
        label="Our Projects"
        title="Building Progress Through Every Project."
        subtitle="Explore the infrastructure and construction work associated with Right Way Commerce Private Limited."
        breadcrumbs={[
          { label: 'Home', path: ROUTES.HOME },
          { label: 'Projects', path: ROUTES.PROJECTS },
        ]}
        bgImage={PROJECTS_HERO_IMAGE.src}
        bgAlt={PROJECTS_HERO_IMAGE.alt}
      />

      <PortfolioIntroSection />

      <PortfolioGallerySection />

      <CTASection
        title="Have a Project in Mind?"
        subtitle="Let's discuss your construction and infrastructure requirements."
        primaryLabel="Contact Us"
        primaryPath={ROUTES.CONTACT}
        secondaryLabel="Get a Quote"
        secondaryPath={ROUTES.QUOTE}
        dark={true}
      />
    </>
  )
}
