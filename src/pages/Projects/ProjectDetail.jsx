import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Building2, Calendar, CheckCircle2, Layers, MapPin } from 'lucide-react'
import PageHero from '../../components/common/PageHero'
import CTASection from '../../components/common/CTASection'
import ScrollReveal from '../../components/common/ScrollReveal'
import ProjectCard from '../../components/projects/ProjectCard'
import ProjectGalleryLightbox from '../../components/projects/ProjectGalleryLightbox'
import { ROUTES } from '../../routes/routeConfig'
import { getProjectBySlug, getRelatedProjects } from '../../data/projectsData'

export default function ProjectDetail() {
  const { slug } = useParams()
  const project = getProjectBySlug(slug)

  if (!project) {
    return (
      <>
        <PageHero
          label="Our Projects"
          title="Project Not Found"
          subtitle="The requested project record does not exist or has not been published."
          breadcrumbs={[
            { label: 'Home', path: ROUTES.HOME },
            { label: 'Projects', path: ROUTES.PROJECTS },
            { label: 'Not Found', path: `/projects/${slug}` },
          ]}
        />
        <section className="page-section">
          <div className="container-site text-center py-10">
            <p className="text-steel text-base mb-8">
              Return to the Projects page to view the latest portfolio updates.
            </p>
            <Link to={ROUTES.PROJECTS} className="btn-primary inline-flex">
              <ArrowLeft size={15} />
              Back to All Projects
            </Link>
          </div>
        </section>
      </>
    )
  }

  const relatedProjects = getRelatedProjects(project, 3)

  const specRows = [
    project.category && { label: 'Project Category', value: project.category, icon: Layers },
    project.status && { label: 'Project Status', value: project.status, icon: CheckCircle2 },
    project.location && { label: 'Location', value: project.location, icon: MapPin },
    project.department && { label: 'Department / Client', value: project.department, icon: Building2 },
    project.period && { label: 'Project Period', value: project.period, icon: Calendar },
  ].filter(Boolean)

  return (
    <>
      <PageHero
        label={project.category || 'Project Detail'}
        title={project.title}
        subtitle={
          [project.location, project.period].filter(Boolean).join(' · ') || undefined
        }
        breadcrumbs={[
          { label: 'Home', path: ROUTES.HOME },
          { label: 'Projects', path: ROUTES.PROJECTS },
          { label: project.title, path: `/projects/${project.slug}` },
        ]}
        bgImage={project.coverImage?.src}
        bgAlt={project.coverImage?.alt || project.title}
      />

      <section className="page-section">
        <div className="container-site">
          <div className="mb-10">
            <Link
              to={ROUTES.PROJECTS}
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-steel hover:text-navy transition-colors"
            >
              <ArrowLeft size={14} />
              Back to All Projects
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <div className="lg:col-span-8">
              <ScrollReveal>
                {project.coverImage?.src && (
                  <div className="relative aspect-[16/9] overflow-hidden bg-navy border border-steel/20 mb-10">
                    <img
                      src={project.coverImage.src}
                      alt={project.coverImage.alt || project.title}
                      className="w-full h-full object-cover"
                      loading="eager"
                    />
                    <div className="absolute top-0 left-0 w-1.5 h-full bg-gold" />
                  </div>
                )}

                {project.overview && (
                  <div className="mb-10">
                    <p className="section-label">Overview</p>
                    <h2 className="font-display text-3xl font-bold text-navy mb-5">
                      Project Overview
                    </h2>
                    <div className="divider-gold mb-6" />
                    <p className="section-body whitespace-pre-line">{project.overview}</p>
                  </div>
                )}

                {project.description && project.description !== project.overview && (
                  <div className="bg-steel/10 border border-steel/20 border-l-[3px] border-l-gold p-7 lg:p-9 mb-10">
                    <h3 className="font-display font-bold text-navy text-xl mb-3">
                      Work Description
                    </h3>
                    <p className="text-steel text-base leading-relaxed whitespace-pre-line">
                      {project.description}
                    </p>
                  </div>
                )}

                {!project.coverImage?.src && project.gallery.length === 0 && (
                  <div className="border border-steel/25 bg-steel/5 p-7 flex items-start gap-4">
                    <div className="w-10 h-10 bg-navy flex items-center justify-center shrink-0">
                      <Building2 size={18} className="text-gold" />
                    </div>
                    <div>
                      <h4 className="font-display font-bold text-navy text-base mb-1">
                        Project Photography Pending
                      </h4>
                      <p className="text-steel text-sm leading-relaxed">
                        Original site photographs and expanded project documentation will be added here once supplied by the company.
                      </p>
                    </div>
                  </div>
                )}

                <ProjectGalleryLightbox
                  gallery={project.gallery}
                  projectTitle={project.title}
                />
              </ScrollReveal>
            </div>

            <aside className="lg:col-span-4 space-y-8">
              <ScrollReveal delay={0.1}>
                {specRows.length > 0 && (
                  <div className="border border-steel/25 bg-white">
                    <div className="bg-navy px-6 py-4 border-b-2 border-gold">
                      <h3 className="font-display font-bold text-white text-sm uppercase tracking-widest">
                        Project Specifications
                      </h3>
                    </div>
                    <dl className="divide-y divide-steel/20">
                      {specRows.map(({ label, value, icon: Icon }) => (
                        <div key={label} className="px-6 py-4">
                          <dt className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-steel mb-1">
                            <Icon size={12} className="text-gold shrink-0" />
                            <span>{label}</span>
                          </dt>
                          <dd className="text-sm font-semibold text-navy leading-snug">
                            {value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )}

                <div className="bg-navy text-white p-7 border-t-[3px] border-gold mt-8">
                  <h3 className="font-display font-bold text-white text-xl mb-3">
                    Have a Similar Requirement?
                  </h3>
                  <p className="text-white/70 text-sm leading-relaxed mb-6">
                    Speak with Right Way Commerce Private Limited about civil, road, bridge, or P.C.C. infrastructure projects.
                  </p>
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

      {relatedProjects.length > 0 && (
        <section className="page-section-alt border-t border-steel/20">
          <div className="container-site">
            <ScrollReveal className="mb-10">
              <p className="section-label">More From Our Portfolio</p>
              <h2 className="section-title mb-4">Related Projects</h2>
              <div className="divider-gold" />
            </ScrollReveal>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {relatedProjects.map((rel, idx) => (
                <ScrollReveal key={rel.id} delay={idx * 0.08}>
                  <ProjectCard project={rel} />
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>
      )}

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
