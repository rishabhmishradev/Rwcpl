import { useState, useMemo, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Camera, ChevronLeft, ChevronRight, MapPin, Maximize2, X } from 'lucide-react'
import PageHero from '../../components/common/PageHero'
import CTASection from '../../components/common/CTASection'
import ScrollReveal from '../../components/common/ScrollReveal'
import { ROUTES } from '../../routes/routeConfig'
import {
  GALLERY_HERO_IMAGE,
  GALLERY_CATEGORIES,
  GALLERY_INTRO,
  VERIFIED_GALLERY_PHOTOS,
  GALLERY_EMPTY_STATE,
} from '../../data/galleryData'

const PAGE_SIZE = 12

// ─── INTRODUCTION SECTION ─────────────────────────────────────────────────────
function GalleryIntroSection() {
  return (
    <section className="page-section border-b border-steel/20">
      <div className="container-site">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <ScrollReveal className="lg:col-span-5">
            <p className="section-label">{GALLERY_INTRO.eyebrow}</p>
            <h2 className="section-title mb-4">{GALLERY_INTRO.heading}</h2>
            <div className="divider-gold" />
          </ScrollReveal>

          <ScrollReveal delay={0.1} className="lg:col-span-7 space-y-5">
            {GALLERY_INTRO.paragraphs.map((text, idx) => (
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

// ─── GALLERY FILTER GRID & LIGHTBOX ───────────────────────────────────────────
function GalleryGridSection() {
  const [activeCategory, setActiveCategory] = useState('All Photos')
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const [lightboxIndex, setLightboxIndex] = useState(null)

  const categoryCounts = useMemo(() => {
    const counts = { 'All Photos': VERIFIED_GALLERY_PHOTOS.length }
    GALLERY_CATEGORIES.slice(1).forEach((cat) => {
      counts[cat] = VERIFIED_GALLERY_PHOTOS.filter((p) => p.category === cat).length
    })
    return counts
  }, [])

  const filteredPhotos = useMemo(() => {
    if (activeCategory === 'All Photos') return VERIFIED_GALLERY_PHOTOS
    return VERIFIED_GALLERY_PHOTOS.filter((p) => p.category === activeCategory)
  }, [activeCategory])

  const visiblePhotos = filteredPhotos.slice(0, visibleCount)
  const hasMore = filteredPhotos.length > visibleCount
  const isOpen = lightboxIndex !== null

  const closeLightbox = useCallback(() => setLightboxIndex(null), [])

  const prevPhoto = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null ? null : (prev - 1 + visiblePhotos.length) % visiblePhotos.length
    )
  }, [visiblePhotos.length])

  const nextPhoto = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null ? null : (prev + 1) % visiblePhotos.length
    )
  }, [visiblePhotos.length])

  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeLightbox()
      if (e.key === 'ArrowLeft' && visiblePhotos.length > 1) prevPhoto()
      if (e.key === 'ArrowRight' && visiblePhotos.length > 1) nextPhoto()
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen, visiblePhotos.length, closeLightbox, prevPhoto, nextPhoto])

  const handleCategoryChange = (category) => {
    setActiveCategory(category)
    setVisibleCount(PAGE_SIZE)
    setLightboxIndex(null)
  }

  const activePhoto = isOpen ? visiblePhotos[lightboxIndex] : null

  return (
    <section className="page-section-alt border-b border-steel/20">
      <div className="container-site">
        {/* Category Filters */}
        <ScrollReveal>
          <div className="mb-12 pb-6 border-b border-steel/25 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
              <p className="section-label mb-1">Filter Archive</p>
              <h3 className="font-display font-bold text-navy text-xl">
                Photography Categories
              </h3>
            </div>

            <div
              className="flex flex-wrap gap-2"
              role="group"
              aria-label="Filter photo gallery by category"
            >
              {GALLERY_CATEGORIES.map((category) => {
                const isActive = activeCategory === category
                const count = categoryCounts[category] || 0
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => handleCategoryChange(category)}
                    aria-pressed={isActive}
                    className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.15em] border transition-colors duration-200 flex items-center gap-2 ${
                      isActive
                        ? 'bg-navy text-white border-navy'
                        : 'bg-white text-navy border-steel/30 hover:border-navy'
                    }`}
                  >
                    <span>{category}</span>
                    {VERIFIED_GALLERY_PHOTOS.length > 0 && (
                      <span
                        className={`text-[10px] px-1.5 py-0.5 ${
                          isActive
                            ? 'bg-gold text-navy'
                            : 'bg-steel/10 text-steel'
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

        {/* Grid or Polished Empty State */}
        {visiblePhotos.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {visiblePhotos.map((photo, idx) => (
                <ScrollReveal key={photo.id} delay={(idx % 3) * 0.08}>
                  <article className="bg-white border border-steel/25 overflow-hidden flex flex-col h-full">
                    <button
                      type="button"
                      onClick={() => setLightboxIndex(idx)}
                      className="group relative aspect-[4/3] w-full overflow-hidden bg-navy text-left focus:outline-none focus:ring-2 focus:ring-gold"
                      aria-label={`View photograph: ${photo.title}`}
                    >
                      <img
                        src={photo.src}
                        alt={photo.alt || photo.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-navy/0 group-hover:bg-navy/35 transition-colors duration-300" />
                      <div className="absolute top-3 left-3 bg-navy text-gold text-[10px] font-semibold uppercase tracking-[0.18em] px-3 py-1">
                        {photo.category}
                      </div>
                      <div className="absolute top-3 right-3 w-8 h-8 bg-navy/90 border border-gold/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <Maximize2 size={14} className="text-gold" />
                      </div>
                    </button>

                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="font-display font-bold text-navy text-lg mb-2">
                          {photo.title}
                        </h3>
                        {photo.caption && (
                          <p className="text-steel text-sm leading-relaxed mb-4">
                            {photo.caption}
                          </p>
                        )}
                      </div>

                      {(photo.location || photo.projectSlug) && (
                        <div className="pt-4 border-t border-steel/15 flex items-center justify-between gap-3 text-xs text-steel">
                          {photo.location && (
                            <span className="inline-flex items-center gap-1.5">
                              <MapPin size={12} className="text-gold shrink-0" />
                              <span>{photo.location}</span>
                            </span>
                          )}
                          {photo.projectSlug && (
                            <Link
                              to={`/projects/${photo.projectSlug}`}
                              className="font-semibold uppercase tracking-[0.15em] text-navy hover:text-gold transition-colors"
                            >
                              Project
                            </Link>
                          )}
                        </div>
                      )}
                    </div>
                  </article>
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
                  Load More Photographs
                  <ArrowRight size={14} />
                </button>
              </div>
            )}
          </>
        ) : (
          <ScrollReveal>
            <div className="bg-white border-x border-b border-steel/25 border-t-[3px] border-t-gold px-6 py-16 sm:px-12 lg:py-24 text-center max-w-3xl mx-auto">
              <div className="w-16 h-16 bg-navy flex items-center justify-center mx-auto mb-7">
                <Camera size={26} className="text-gold" />
              </div>

              <p className="section-label">{GALLERY_EMPTY_STATE.eyebrow}</p>
              <h3 className="font-display font-bold text-navy text-2xl sm:text-3xl mb-4">
                {VERIFIED_GALLERY_PHOTOS.length > 0
                  ? `No photographs listed under ${activeCategory}.`
                  : GALLERY_EMPTY_STATE.heading}
              </h3>
              <p className="text-steel text-sm sm:text-base leading-relaxed max-w-xl mx-auto mb-8">
                {VERIFIED_GALLERY_PHOTOS.length > 0
                  ? 'Select another category above or view all published photographs.'
                  : GALLERY_EMPTY_STATE.description}
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                {VERIFIED_GALLERY_PHOTOS.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => handleCategoryChange('All Photos')}
                    className="btn-primary"
                  >
                    Show All Photos
                    <ArrowRight size={14} />
                  </button>
                ) : (
                  <>
                    <Link to={ROUTES.PROJECTS} className="btn-primary">
                      Explore Our Projects
                      <ArrowRight size={14} />
                    </Link>
                    <Link to={ROUTES.SERVICES} className="btn-secondary">
                      Explore Services
                    </Link>
                  </>
                )}
              </div>
            </div>
          </ScrollReveal>
        )}
      </div>

      {/* Full-Screen Lightbox Viewer */}
      <AnimatePresence>
        {isOpen && activePhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/95 flex flex-col justify-between p-4 sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label={`${activePhoto.title} viewer`}
          >
            <div className="flex items-center justify-between gap-4 text-white">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold block">
                  {activePhoto.category}
                </span>
                <p className="font-display font-bold text-lg text-white">
                  {activePhoto.title}
                </p>
              </div>
              <button
                type="button"
                onClick={closeLightbox}
                className="w-10 h-10 border border-white/25 hover:border-gold flex items-center justify-center text-white hover:text-gold transition-colors"
                aria-label="Close gallery viewer"
              >
                <X size={20} />
              </button>
            </div>

            <div className="relative flex-1 flex items-center justify-center my-4 overflow-hidden">
              {visiblePhotos.length > 1 && (
                <button
                  type="button"
                  onClick={prevPhoto}
                  className="absolute left-0 sm:left-4 z-10 w-11 h-11 bg-navy/85 border border-gold/60 flex items-center justify-center text-white hover:bg-gold hover:text-navy transition-colors"
                  aria-label="Previous photograph"
                >
                  <ChevronLeft size={20} />
                </button>
              )}

              <motion.img
                key={activePhoto.src}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                src={activePhoto.src}
                alt={activePhoto.alt || activePhoto.title}
                className="max-h-[75vh] max-w-full object-contain border border-white/15"
              />

              {visiblePhotos.length > 1 && (
                <button
                  type="button"
                  onClick={nextPhoto}
                  className="absolute right-0 sm:right-4 z-10 w-11 h-11 bg-navy/85 border border-gold/60 flex items-center justify-center text-white hover:bg-gold hover:text-navy transition-colors"
                  aria-label="Next photograph"
                >
                  <ChevronRight size={20} />
                </button>
              )}
            </div>

            <div className="text-center text-xs text-white/65">
              Image {lightboxIndex + 1} of {visiblePhotos.length}
              {activePhoto.caption ? ` · ${activePhoto.caption}` : ''}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}

// ─── PHOTO GALLERY PAGE ───────────────────────────────────────────────────────
export default function Gallery() {
  return (
    <>
      <PageHero
        label="Photo Gallery"
        title="Visual Record of Our Infrastructure Work."
        subtitle="Browse curated site photography from Right Way Commerce Private Limited’s construction and infrastructure portfolio."
        breadcrumbs={[
          { label: 'Home', path: ROUTES.HOME },
          { label: 'Photo Gallery', path: ROUTES.GALLERY },
        ]}
        bgImage={GALLERY_HERO_IMAGE.src}
        bgAlt={GALLERY_HERO_IMAGE.alt}
      />

      <GalleryIntroSection />

      <GalleryGridSection />

      <CTASection
        title="Have a Project in Mind?"
        subtitle="Connect with Right Way Commerce Private Limited to discuss your construction and infrastructure requirements."
        primaryLabel="Contact Us"
        primaryPath={ROUTES.CONTACT}
        secondaryLabel="Get a Quote"
        secondaryPath={ROUTES.QUOTE}
        dark={true}
      />
    </>
  )
}
