import { useState, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Calendar, Download, Eye, FileText, Lock, ShieldCheck, X } from 'lucide-react'

/**
 * DocumentRecordCard — Reusable corporate registration & document presentation component.
 *
 * Visibility rules:
 *  - Shows title, category, optional issuingAuthority, optional issueDate, and approvedFields.
 *  - Preview action renders ONLY when `doc.isFilePublic === true && Boolean(doc.fileUrl)`.
 *  - Download action renders ONLY when `doc.isDownloadApproved === true && Boolean(doc.fileUrl)`.
 *  - When not approved for public file display, exposes zero file paths and displays
 *    only the approved registration information.
 */
export default function DocumentRecordCard({ doc }) {
  const [previewOpen, setPreviewOpen] = useState(false)

  const canPreview = Boolean(doc?.isFilePublic && doc?.fileUrl)
  const canDownload = Boolean(doc?.isDownloadApproved && doc?.fileUrl)

  useEffect(() => {
    if (!previewOpen) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setPreviewOpen(false)
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [previewOpen])

  if (!doc) return null

  const isPdf = typeof doc.fileUrl === 'string' && doc.fileUrl.toLowerCase().endsWith('.pdf')

  return (
    <>
      <article className="bg-white border-x border-b border-steel/25 border-t-[3px] border-t-gold flex flex-col h-full">
        {/* Card Header */}
        <div className="p-7 lg:p-9 border-b border-steel/20">
          <div className="flex items-start justify-between gap-4 mb-4">
            <span className="inline-block bg-navy text-gold text-[10px] font-semibold uppercase tracking-[0.2em] px-3 py-1.5">
              {doc.category}
            </span>
            <FileText size={20} className="text-gold shrink-0" />
          </div>

          <h3 className="font-display font-bold text-navy text-2xl lg:text-3xl leading-snug mb-3">
            {doc.title}
          </h3>

          {doc.summary && (
            <p className="text-steel text-sm lg:text-base leading-relaxed">
              {doc.summary}
            </p>
          )}

          {/* Optional Authority & Issue Date */}
          {(doc.issuingAuthority || doc.issueDate) && (
            <div className="flex flex-wrap gap-x-6 gap-y-2 mt-5 pt-4 border-t border-steel/15 text-xs text-steel">
              {doc.issuingAuthority && (
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck size={13} className="text-gold shrink-0" />
                  <span>Issuing Authority: {doc.issuingAuthority}</span>
                </span>
              )}
              {doc.issueDate && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar size={13} className="text-gold shrink-0" />
                  <span>Date: {doc.issueDate}</span>
                </span>
              )}
            </div>
          )}
        </div>

        {/* Approved Registration Information Rows */}
        <div className="p-7 lg:p-9 flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-steel mb-4">
            Approved Registration Details
          </p>
          <dl className="divide-y divide-steel/20 border-t border-b border-steel/20">
            {doc.approvedFields?.map((field) => (
              <div
                key={field.label}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4"
              >
                <dt className="text-xs font-semibold uppercase tracking-[0.15em] text-steel shrink-0">
                  {field.label}
                </dt>
                <dd className="text-sm font-semibold text-navy sm:text-right break-all sm:break-normal">
                  {field.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Actions Footer — strictly respects public visibility flags */}
        <div className="px-7 py-5 lg:px-9 bg-steel/5 border-t border-steel/20 flex flex-wrap items-center justify-between gap-3">
          {canPreview || canDownload ? (
            <div className="flex flex-wrap items-center gap-3">
              {canPreview && (
                <button
                  type="button"
                  onClick={() => setPreviewOpen(true)}
                  className="inline-flex items-center gap-2 bg-navy text-white text-xs font-semibold uppercase tracking-[0.15em] px-4 py-2.5 hover:bg-gold hover:text-navy transition-colors"
                >
                  <Eye size={14} />
                  <span>Preview</span>
                </button>
              )}
              {canDownload && (
                <a
                  href={doc.fileUrl}
                  download
                  className="inline-flex items-center gap-2 border border-navy text-navy text-xs font-semibold uppercase tracking-[0.15em] px-4 py-2.5 hover:bg-navy hover:text-white transition-colors"
                >
                  <Download size={14} />
                  <span>Download</span>
                </a>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2 text-xs text-steel">
              <Lock size={13} className="text-gold shrink-0" />
              <span>Summary record displayed · Original document file not publicly exposed</span>
            </div>
          )}
        </div>
      </article>

      {/* Approved File Preview Modal */}
      <AnimatePresence>
        {previewOpen && canPreview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/90 flex flex-col p-4 sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label={`${doc.title} preview`}
          >
            <div className="flex items-center justify-between gap-4 pb-4 text-white">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold block">
                  {doc.category}
                </span>
                <h4 className="font-display font-bold text-lg text-white">
                  {doc.title}
                </h4>
              </div>
              <div className="flex items-center gap-3">
                {canDownload && (
                  <a
                    href={doc.fileUrl}
                    download
                    className="inline-flex items-center gap-2 bg-gold text-navy text-xs font-semibold uppercase tracking-[0.15em] px-4 py-2"
                  >
                    <Download size={14} />
                    <span>Download</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setPreviewOpen(false)}
                  className="w-10 h-10 border border-white/25 hover:border-gold flex items-center justify-center text-white hover:text-gold transition-colors"
                  aria-label="Close document preview"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="flex-1 bg-white border border-steel/30 overflow-hidden flex items-center justify-center">
              {isPdf ? (
                <iframe
                  src={doc.fileUrl}
                  title={doc.title}
                  className="w-full h-full"
                />
              ) : (
                <img
                  src={doc.fileUrl}
                  alt={doc.title}
                  className="max-h-full max-w-full object-contain"
                />
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
