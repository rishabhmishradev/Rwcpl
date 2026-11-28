import { useState, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Calendar,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Lock,
  ShieldCheck,
  X,
} from 'lucide-react'
import { COMPANY } from '../../data/company'

/**
 * CertificateDocumentCard — Reusable document gallery card + responsive Document Viewer modal.
 *
 * Supports:
 *  - Document thumbnail or clean document-sheet visual preview
 *  - Document title & category
 *  - Issuing authority (rendered only when verified)
 *  - Issue date (rendered only when available)
 *  - View Document action (PDF/image viewer when fileUrl exists, or structured summary sheet)
 *  - Download Document action (rendered ONLY when isDownloadApproved && fileUrl exist)
 */
export default function CertificateDocumentCard({ doc }) {
  const [viewerOpen, setViewerOpen] = useState(false)

  const hasFile = Boolean(doc?.fileUrl)
  const canDownload = Boolean(doc?.isDownloadApproved && doc?.fileUrl)
  const isPdf =
    doc?.fileType === 'pdf' ||
    (typeof doc?.fileUrl === 'string' && doc.fileUrl.toLowerCase().endsWith('.pdf'))

  useEffect(() => {
    if (!viewerOpen) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setViewerOpen(false)
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [viewerOpen])

  if (!doc || !doc.isApprovedForPublicGallery) return null

  return (
    <>
      <article className="bg-white border-x border-b border-steel/25 border-t-[3px] border-t-gold flex flex-col h-full group">
        {/* Document Thumbnail / Visual Sheet Preview */}
        <button
          type="button"
          onClick={() => setViewerOpen(true)}
          className="relative aspect-[16/10] w-full bg-steel/10 border-b border-steel/20 overflow-hidden text-left focus:outline-none focus:ring-2 focus:ring-gold"
          aria-label={`View document: ${doc.title}`}
        >
          {doc.thumbnailUrl ? (
            <img
              src={doc.thumbnailUrl}
              alt={`${doc.title} preview`}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="absolute inset-0 p-6 flex items-center justify-center bg-steel/5">
              {/* Architectural Document Sheet Preview */}
              <div className="w-full max-w-[260px] bg-white border border-steel/25 shadow-sm p-5 transition-transform duration-300 group-hover:-translate-y-0.5">
                <div className="flex items-center justify-between border-b border-steel/20 pb-3 mb-3">
                  <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-gold">
                    {COMPANY.shortName} Record
                  </span>
                  <FileText size={14} className="text-navy" />
                </div>
                <p className="font-display font-bold text-navy text-xs leading-snug mb-3 truncate">
                  {doc.title}
                </p>
                <div className="space-y-1.5">
                  {doc.approvedDetails?.slice(0, 3).map((field) => (
                    <div key={field.label} className="flex justify-between gap-2 text-[10px]">
                      <span className="text-steel truncate">{field.label}</span>
                      <span className="text-navy font-semibold truncate max-w-[125px]">
                        {field.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Category Badge */}
          <div className="absolute top-3 left-3 bg-navy text-gold text-[10px] font-semibold uppercase tracking-[0.18em] px-3 py-1.5">
            {doc.category}
          </div>
        </button>

        {/* Card Content */}
        <div className="p-7 lg:p-8 flex-1 flex flex-col">
          <h3 className="font-display font-bold text-navy text-xl lg:text-2xl leading-snug mb-3">
            {doc.title}
          </h3>

          {doc.summary && (
            <p className="text-steel text-sm leading-relaxed mb-5">
              {doc.summary}
            </p>
          )}

          {/* Optional Authority & Issue Date */}
          {(doc.issuingAuthority || doc.issueDate) && (
            <div className="flex flex-wrap gap-x-5 gap-y-2 mb-5 pb-4 border-b border-steel/15 text-xs text-steel">
              {doc.issuingAuthority && (
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck size={13} className="text-gold shrink-0" />
                  <span>{doc.issuingAuthority}</span>
                </span>
              )}
              {doc.issueDate && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar size={13} className="text-gold shrink-0" />
                  <span>Issued: {doc.issueDate}</span>
                </span>
              )}
            </div>
          )}

          {/* Key Approved Fields */}
          {Array.isArray(doc.approvedDetails) && doc.approvedDetails.length > 0 && (
            <dl className="divide-y divide-steel/15 border-t border-steel/20 mt-auto">
              {doc.approvedDetails.map((field) => (
                <div
                  key={field.label}
                  className="py-2.5 flex items-baseline justify-between gap-4 text-xs"
                >
                  <dt className="font-semibold uppercase tracking-[0.14em] text-steel shrink-0">
                    {field.label}
                  </dt>
                  <dd className="font-semibold text-navy text-right break-all sm:break-normal">
                    {field.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        {/* Card Actions */}
        <div className="px-7 py-5 lg:px-8 bg-steel/5 border-t border-steel/20 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setViewerOpen(true)}
            className="inline-flex items-center gap-2 bg-navy text-white text-xs font-semibold uppercase tracking-[0.15em] px-4 py-2.5 hover:bg-gold hover:text-navy transition-colors"
          >
            <Eye size={14} />
            <span>View Document</span>
          </button>

          {canDownload && (
            <a
              href={doc.fileUrl}
              download
              className="inline-flex items-center gap-2 border border-navy text-navy text-xs font-semibold uppercase tracking-[0.15em] px-4 py-2.5 hover:bg-navy hover:text-white transition-colors"
            >
              <Download size={14} />
              <span>Download Document</span>
            </a>
          )}
        </div>
      </article>

      {/* Responsive Document Viewer Modal */}
      <AnimatePresence>
        {viewerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/90 flex flex-col p-3 sm:p-6 lg:p-10"
            role="dialog"
            aria-modal="true"
            aria-label={`${doc.title} document viewer`}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between gap-4 pb-4 text-white border-b border-white/15">
              <div className="min-w-0">
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold block">
                  {doc.category}
                </span>
                <h4 className="font-display font-bold text-lg sm:text-xl text-white truncate">
                  {doc.title}
                </h4>
              </div>

              <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                {canDownload && (
                  <a
                    href={doc.fileUrl}
                    download
                    className="inline-flex items-center gap-2 bg-gold text-navy text-xs font-semibold uppercase tracking-[0.15em] px-3.5 py-2.5 hover:bg-white transition-colors"
                  >
                    <Download size={14} />
                    <span className="hidden sm:inline">Download Document</span>
                  </a>
                )}
                {hasFile && (
                  <a
                    href={doc.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 border border-white/25 text-white text-xs font-semibold uppercase tracking-[0.15em] px-3 py-2.5 hover:border-gold hover:text-gold transition-colors"
                    aria-label="Open file in new tab"
                  >
                    <ExternalLink size={14} />
                    <span className="hidden sm:inline">Open</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setViewerOpen(false)}
                  className="w-10 h-10 border border-white/25 hover:border-gold flex items-center justify-center text-white hover:text-gold transition-colors"
                  aria-label="Close document viewer"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Viewer Body */}
            <div className="flex-1 mt-4 bg-white border border-steel/30 overflow-y-auto flex items-center justify-center">
              {hasFile ? (
                isPdf ? (
                  <div className="w-full h-full flex flex-col">
                    <iframe
                      src={doc.fileUrl}
                      title={doc.title}
                      className="w-full flex-1 min-h-[65vh]"
                    />
                    <div className="p-3 bg-steel/10 border-t border-steel/20 text-center sm:hidden">
                      <a
                        href={doc.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-navy"
                      >
                        <ExternalLink size={13} />
                        <span>Open PDF on Mobile</span>
                      </a>
                    </div>
                  </div>
                ) : (
                  <img
                    src={doc.fileUrl}
                    alt={doc.title}
                    className="max-h-full max-w-full object-contain p-4"
                  />
                )
              ) : (
                /* Verified Registration Summary Sheet when original PDF is restricted/unattached */
                <div className="w-full max-w-2xl p-6 sm:p-10 my-auto">
                  <div className="border-x border-b border-steel/25 border-t-[3px] border-t-gold p-6 sm:p-9 bg-white">
                    <div className="flex items-start justify-between gap-4 pb-5 mb-6 border-b border-steel/20">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold mb-1">
                          {COMPANY.legalName}
                        </p>
                        <h5 className="font-display font-bold text-navy text-2xl">
                          {doc.title}
                        </h5>
                      </div>
                      <FileText size={24} className="text-gold shrink-0" />
                    </div>

                    {doc.summary && (
                      <p className="text-steel text-sm leading-relaxed mb-6">
                        {doc.summary}
                      </p>
                    )}

                    <dl className="divide-y divide-steel/20 border-t border-b border-steel/20 mb-6">
                      {doc.approvedDetails?.map((field) => (
                        <div
                          key={field.label}
                          className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-6"
                        >
                          <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-steel">
                            {field.label}
                          </dt>
                          <dd className="text-sm font-semibold text-navy sm:text-right">
                            {field.value}
                          </dd>
                        </div>
                      ))}
                    </dl>

                    <div className="flex items-start gap-2.5 text-xs text-steel bg-steel/10 p-4">
                      <Lock size={14} className="text-gold shrink-0 mt-0.5" />
                      <span>
                        Approved summary details displayed. Original document download is disabled unless explicitly authorized for public file distribution.
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
