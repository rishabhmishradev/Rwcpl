import { Link } from 'react-router-dom'
import { ArrowRight, Building2, CheckCircle2 } from 'lucide-react'
import ScrollReveal, { revealVariants } from '../common/ScrollReveal'

/**
 * DepartmentShowcaseItem — Reusable editorial presentation block for a verified department.
 * Supports:
 *  - name
 *  - overview
 *  - responsibilities (array)
 *  - images (array of { src, alt })
 *  - relatedServices (array of { label, path })
 *  - relatedProjects (array of { label, path })
 */
export default function DepartmentShowcaseItem({ department, index = 0 }) {
  if (!department) return null

  const isImageLeft = index % 2 === 0
  const primaryImage =
    Array.isArray(department.images) && department.images.length > 0
      ? department.images[0]
      : null

  return (
    <article className="py-14 lg:py-20 border-b border-steel/20 last:border-b-0">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">

        {/* Photograph Column */}
        <ScrollReveal
          variant={isImageLeft ? revealVariants.slideLeft : revealVariants.slideRight}
          className={`lg:col-span-5 ${isImageLeft ? 'lg:order-1' : 'lg:order-2'}`}
        >
          <div className="relative aspect-[4/3] overflow-hidden bg-navy border border-steel/20">
            {primaryImage?.src ? (
              <img
                src={primaryImage.src}
                alt={primaryImage.alt || department.name}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6">
                <div className="w-12 h-12 border border-gold/50 flex items-center justify-center">
                  <Building2 size={22} className="text-gold" />
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/60">
                  Photograph Pending
                </span>
              </div>
            )}

            {department.number && (
              <div className="absolute bottom-0 left-0 bg-navy px-4 py-2.5 border-t border-r border-gold/60">
                <span className="font-display font-bold text-gold text-sm tracking-widest">
                  {department.number}
                </span>
              </div>
            )}
          </div>
        </ScrollReveal>

        {/* Details Column */}
        <ScrollReveal
          variant={isImageLeft ? revealVariants.slideRight : revealVariants.slideLeft}
          delay={0.08}
          className={`lg:col-span-7 ${isImageLeft ? 'lg:order-2' : 'lg:order-1'}`}
        >
          <p className="section-label">Verified Department</p>
          <h3 className="font-display font-bold text-navy text-2xl sm:text-3xl mb-4">
            {department.name}
          </h3>
          <div className="divider-gold mb-6" />

          {department.overview && (
            <p className="section-body mb-7">{department.overview}</p>
          )}

          {Array.isArray(department.responsibilities) &&
            department.responsibilities.length > 0 && (
              <div className="mb-8 pt-6 border-t border-steel/20">
                <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-navy mb-4">
                  Key Responsibilities
                </h4>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {department.responsibilities.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-steel leading-relaxed"
                    >
                      <CheckCircle2 size={15} className="text-gold shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

          {/* Related Services & Related Projects */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-5 border-t border-steel/20">
            {Array.isArray(department.relatedServices) &&
              department.relatedServices.length > 0 && (
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-steel mb-3">
                    Related Services
                  </p>
                  <ul className="space-y-2">
                    {department.relatedServices.map((srv) => (
                      <li key={srv.path}>
                        <Link
                          to={srv.path}
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-navy hover:text-gold transition-colors"
                        >
                          <span>{srv.label}</span>
                          <ArrowRight size={13} />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

            {Array.isArray(department.relatedProjects) &&
              department.relatedProjects.length > 0 && (
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-steel mb-3">
                    Related Projects
                  </p>
                  <ul className="space-y-2">
                    {department.relatedProjects.map((proj) => (
                      <li key={proj.path}>
                        <Link
                          to={proj.path}
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-navy hover:text-gold transition-colors"
                        >
                          <span>{proj.label}</span>
                          <ArrowRight size={13} />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
          </div>
        </ScrollReveal>
      </div>
    </article>
  )
}
