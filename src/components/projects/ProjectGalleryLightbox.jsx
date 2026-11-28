import { useState, useEffect, useCallback } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react'

/**
 * ProjectGalleryLightbox — Responsive multi-image project gallery with
 * full-screen lightbox preview and keyboard navigation.
 * Renders nothing when gallery is empty.
 */
export default function ProjectGalleryLightbox({ gallery = [], projectTitle = '' }) {
  const [activeIndex, setActiveIndex] = useState(null)

  const hasImages = Array.isArray(gallery) && gallery.length > 0
  const isOpen = activeIndex !== null

  const handleClose = useCallback(() => setActiveIndex(null), [])

  const handlePrev = useCallback(() => {
    setActiveIndex((prev) =>
      prev === null ? null : (prev - 1 + gallery.length) % gallery.length
    )
  }, [gallery.length])

  const handleNext = useCallback(() => {
    setActiveIndex((prev) =>
      prev === null ? null : (prev + 1) % gallery.length
    )
  }, [gallery.length])

  useEffect(() => {
    if (!isOpen) return

    const onKeyDown = (e) => {
      if (e.key === 'Escape') handleClose()
      if (e.key === 'ArrowLeft' && gallery.length > 1) handlePrev()
      if (e.key === 'ArrowRight' && gallery.length > 1) handleNext()
    }

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen, gallery.length, handleClose, handlePrev, handleNext])

  if (!hasImages) return null

  const activeImage = isOpen ? gallery[activeIndex] : null

  return (
    <div className="mt-12 pt-10 border-t border-steel/25">
      <div className="flex items-end justify-between gap-4 mb-6">
        <div>
          <p className="section-label">Site Photography</p>
          <h3 className="font-display font-bold text-navy text-2xl">
            Project Gallery
          </h3>
        </div>
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-steel">
          {gallery.length} {gallery.length === 1 ? 'Photograph' : 'Photographs'}
        </span>
      </div>

      {/* Responsive Image Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {gallery.map((item, idx) => (
          <button
            key={`${item.src}-${idx}`}
            type="button"
            onClick={() => setActiveIndex(idx)}
            className="group relative aspect-[4/3] overflow-hidden bg-navy border border-steel/20 text-left focus:outline-none focus:ring-2 focus:ring-gold"
            aria-label={`View photograph ${idx + 1} of ${projectTitle}`}
          >
            <img
              src={item.src}
              alt={item.alt || `${projectTitle} — Photograph ${idx + 1}`}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-navy/0 group-hover:bg-navy/40 transition-colors duration-300" />
            <div className="absolute top-3 right-3 w-8 h-8 bg-navy/90 border border-gold/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
              <Maximize2 size={14} className="text-gold" />
            </div>
            {item.caption && (
              <div className="absolute bottom-0 left-0 right-0 bg-navy/90 px-3 py-2 text-xs text-white/85 truncate border-t border-gold/40">
                {item.caption}
              </div>
            )}
          </button>
        ))}
      </div>

      {/* Full-Screen Lightbox */}
      <AnimatePresence>
        {isOpen && activeImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/95 flex flex-col justify-between p-4 sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label={`${projectTitle} image viewer`}
          >
            {/* Top Bar */}
            <div className="flex items-center justify-between gap-4 text-white z-10">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
                  {projectTitle}
                </p>
                <p className="text-xs text-white/60 mt-0.5">
                  Image {activeIndex + 1} of {gallery.length}
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="w-10 h-10 border border-white/25 hover:border-gold flex items-center justify-center text-white hover:text-gold transition-colors"
                aria-label="Close image viewer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Main Image Container */}
            <div className="relative flex-1 flex items-center justify-center my-4 overflow-hidden">
              {gallery.length > 1 && (
                <button
                  type="button"
                  onClick={handlePrev}
                  className="absolute left-0 sm:left-4 z-10 w-11 h-11 bg-navy/85 border border-gold/60 flex items-center justify-center text-white hover:bg-gold hover:text-navy transition-colors"
                  aria-label="Previous image"
                >
                  <ChevronLeft size={20} />
                </button>
              )}

              <motion.img
                key={activeImage.src}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                src={activeImage.src}
                alt={activeImage.alt || projectTitle}
                className="max-h-[75vh] max-w-full object-contain border border-white/15"
              />

              {gallery.length > 1 && (
                <button
                  type="button"
                  onClick={handleNext}
                  className="absolute right-0 sm:right-4 z-10 w-11 h-11 bg-navy/85 border border-gold/60 flex items-center justify-center text-white hover:bg-gold hover:text-navy transition-colors"
                  aria-label="Next image"
                >
                  <ChevronRight size={20} />
                </button>
              )}
            </div>

            {/* Caption */}
            <div className="text-center min-h-[1.5rem]">
              {activeImage.caption && (
                <p className="text-sm text-white/80">{activeImage.caption}</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
