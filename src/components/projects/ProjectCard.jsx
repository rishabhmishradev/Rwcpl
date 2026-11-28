import { Link } from 'react-router-dom'
import { ArrowRight, Building2, Calendar, MapPin } from 'lucide-react'

/**
 * ProjectCard — Reusable project preview card
 * Supports coverImage, title, location, category, status, period,
 * shortDescription, and View Project link.
 */
export default function ProjectCard({ project }) {
  if (!project) return null

  return (
    <article className="group bg-white border border-steel/25 hover:border-navy transition-colors duration-300 flex flex-col h-full">
      {/* Project Photograph */}
      <Link
        to={`/projects/${project.slug}`}
        className="block relative aspect-[16/10] bg-steel/10 overflow-hidden border-b border-steel/20"
      >
        {project.coverImage?.src ? (
          <img
            src={project.coverImage.src}
            alt={project.coverImage.alt || project.title}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6">
            <div className="w-12 h-12 bg-navy/10 flex items-center justify-center">
              <Building2 size={22} className="text-navy/50" />
            </div>
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-steel text-center">
              Photograph Pending
            </span>
          </div>
        )}

        {/* Category Badge */}
        {project.category && (
          <div className="absolute top-4 left-4 bg-navy text-gold text-[10px] font-semibold uppercase tracking-[0.18em] px-3 py-1.5">
            {project.category}
          </div>
        )}

        {/* Status Badge */}
        {project.status && (
          <div className="absolute top-4 right-4 bg-white/95 text-navy border border-steel/25 text-[10px] font-semibold uppercase tracking-[0.15em] px-2.5 py-1">
            {project.status}
          </div>
        )}
      </Link>

      {/* Card Body */}
      <div className="p-6 lg:p-7 flex flex-col flex-1">
        <h3 className="font-display font-bold text-navy text-lg leading-snug mb-3 group-hover:text-gold transition-colors">
          <Link to={`/projects/${project.slug}`}>{project.title}</Link>
        </h3>

        {project.shortDescription && (
          <p className="text-steel text-sm leading-relaxed mb-5 line-clamp-3">
            {project.shortDescription}
          </p>
        )}

        {/* Meta */}
        {(project.location || project.period) && (
          <ul className="space-y-2 mb-6 mt-auto pt-4 border-t border-steel/15">
            {project.location && (
              <li className="flex items-start gap-2 text-xs text-steel">
                <MapPin size={13} className="text-gold shrink-0 mt-0.5" />
                <span>{project.location}</span>
              </li>
            )}
            {project.period && (
              <li className="flex items-center gap-2 text-xs text-steel">
                <Calendar size={13} className="text-gold shrink-0" />
                <span>{project.period}</span>
              </li>
            )}
          </ul>
        )}

        <div className={project.location || project.period ? '' : 'mt-auto pt-4 border-t border-steel/15'}>
          <Link
            to={`/projects/${project.slug}`}
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-navy group-hover:text-gold transition-colors"
          >
            View Project
            <ArrowRight
              size={13}
              className="group-hover:translate-x-0.5 transition-transform"
            />
          </Link>
        </div>
      </div>
    </article>
  )
}
