import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { FolderOpen, Lock, Scale } from 'lucide-react'
import PageHero from '../../components/common/PageHero'
import CTASection from '../../components/common/CTASection'
import ScrollReveal from '../../components/common/ScrollReveal'
import CertificateDocumentCard from '../../components/certificates/CertificateDocumentCard'
import { ROUTES } from '../../routes/routeConfig'
import {
  CERTIFICATES_HERO_IMAGE,
  CERTIFICATES_INTRO,
  CERTIFICATE_CATEGORIES,
  APPROVED_CERTIFICATES,
} from '../../data/certificatesData'

// ─── SECTION 3 — DOCUMENT INTRODUCTION ────────────────────────────────────────
function DocumentIntroductionSection() {
  return (
    <section className="page-section border-b border-steel/20">
      <div className="container-site">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <ScrollReveal className="lg:col-span-5">
            <p className="section-label">{CERTIFICATES_INTRO.eyebrow}</p>
            <h2 className="section-title mb-4">{CERTIFICATES_INTRO.heading}</h2>
            <div className="divider-gold" />
          </ScrollReveal>

          <ScrollReveal delay={0.1} className="lg:col-span-7 space-y-5">
            {CERTIFICATES_INTRO.paragraphs.map((text, idx) => (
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

// ─── SECTION 4, 5, 6, 7 — DOCUMENT GALLERY, VIEWER & EMPTY STATE ──────────────
function DocumentGallerySection() {
  const [activeCategory, setActiveCategory] = useState('All Documents')

  // Hide categories that have zero approved documents (while keeping 'All Documents')
  const visibleCategories = useMemo(() => {
    return CERTIFICATE_CATEGORIES.filter((cat) => {
      if (cat === 'All Documents') return true
      return APPROVED_CERTIFICATES.some((doc) => doc.category === cat)
    })
  }, [])

  const categoryCounts = useMemo(() => {
    const counts = { 'All Documents': APPROVED_CERTIFICATES.length }
    visibleCategories.slice(1).forEach((cat) => {
      counts[cat] = APPROVED_CERTIFICATES.filter((d) => d.category === cat).length
    })
    return counts
  }, [visibleCategories])

  const filteredDocs = useMemo(() => {
    if (activeCategory === 'All Documents') return APPROVED_CERTIFICATES
    return APPROVED_CERTIFICATES.filter((d) => d.category === activeCategory)
  }, [activeCategory])

  return (
    <section className="page-section-alt border-b border-steel/20">
      <div className="container-site">
        {/* Category Filters */}
        {APPROVED_CERTIFICATES.length > 0 && (
          <ScrollReveal>
            <div className="mb-12 pb-6 border-b border-steel/25 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div>
                <p className="section-label mb-1">Approved Records</p>
                <h3 className="font-display font-bold text-navy text-xl">
                  Document Categories
                </h3>
              </div>

              <div
                className="flex flex-wrap gap-2"
                role="group"
                aria-label="Filter approved documents by category"
              >
                {visibleCategories.map((category) => {
                  const isActive = activeCategory === category
                  const count = categoryCounts[category] || 0
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setActiveCategory(category)}
                      aria-pressed={isActive}
                      className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.15em] border transition-colors duration-200 flex items-center gap-2 ${
                        isActive
                          ? 'bg-navy text-white border-navy'
                          : 'bg-white text-navy border-steel/30 hover:border-navy'
                      }`}
                    >
                      <span>{category}</span>
                      <span
                        className={`text-[10px] px-1.5 py-0.5 ${
                          isActive
                            ? 'bg-gold text-navy'
                            : 'bg-steel/10 text-steel'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          </ScrollReveal>
        )}

        {/* Document Grid or Clean Empty State */}
        {filteredDocs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {filteredDocs.map((doc, idx) => (
              <ScrollReveal key={doc.id} delay={(idx % 2) * 0.08}>
                <CertificateDocumentCard doc={doc} />
              </ScrollReveal>
            ))}
          </div>
        ) : (
          <ScrollReveal>
            <div className="bg-white border-x border-b border-steel/25 border-t-[3px] border-t-gold px-6 py-16 sm:px-12 text-center max-w-2xl mx-auto">
              <div className="w-14 h-14 bg-navy flex items-center justify-center mx-auto mb-6">
                <FolderOpen size={24} className="text-gold" />
              </div>
              <p className="section-label">Repository Status</p>
              <h3 className="font-display font-bold text-navy text-2xl mb-3">
                No approved documents available.
              </h3>
              <p className="text-steel text-sm sm:text-base leading-relaxed">
                Only verified and publicly approved corporate documents are displayed here.
              </p>
            </div>
          </ScrollReveal>
        )}
      </div>
    </section>
  )
}

// ─── VISIBILITY POLICY & LEGAL LINK BAND ──────────────────────────────────────
function DocumentationPolicyBand() {
  return (
    <section className="py-16 lg:py-20 bg-navy text-white">
      <div className="container-site">
        <ScrollReveal>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 border border-white/15 p-8 lg:p-10">
            <div className="flex items-start gap-4 max-w-2xl">
              <div className="w-11 h-11 border border-gold/60 flex items-center justify-center shrink-0">
                <Lock size={19} className="text-gold" />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold mb-2">
                  Publication Policy
                </p>
                <h3 className="font-display font-bold text-white text-xl mb-2">
                  Controlled Document Visibility
                </h3>
                <p className="text-white/75 text-sm leading-relaxed">
                  Unapproved records and confidential identification files are excluded from public display. Full corporate registration particulars are available on our Legal &amp; Registrations page.
                </p>
              </div>
            </div>

            <Link to={ROUTES.LEGAL} className="btn-outline-white shrink-0">
              <Scale size={15} />
              <span>Legal &amp; Registrations</span>
            </Link>
          </div>
        </ScrollReveal>
      </div>
    </section>
  )
}

// ─── CERTIFICATES & DOCUMENTS PAGE ────────────────────────────────────────────
export default function Certificates() {
  return (
    <>
      {/* SECTION 2 — HERO SECTION */}
      <PageHero
        label="Certificates & Documents"
        title="Our Credentials. Our Documentation."
        subtitle="Explore the available corporate registration records and supporting documents of Right Way Commerce Private Limited."
        breadcrumbs={[
          { label: 'Home', path: ROUTES.HOME },
          { label: 'Certificates & Documents', path: ROUTES.CERTIFICATES },
        ]}
        bgImage={CERTIFICATES_HERO_IMAGE.src}
        bgAlt={CERTIFICATES_HERO_IMAGE.alt}
      />

      {/* SECTION 3 — DOCUMENT INTRODUCTION */}
      <DocumentIntroductionSection />

      {/* SECTION 4, 5, 6, 7 — DOCUMENT GALLERY, VIEWER & EMPTY STATE */}
      <DocumentGallerySection />

      {/* POLICY & LEGAL CROSS-LINK */}
      <DocumentationPolicyBand />

      {/* SECTION 8 — CTA SECTION */}
      <CTASection
        title="Need Corporate Documentation?"
        subtitle="Contact Right Way Commerce Private Limited for further company-related enquiries."
        primaryLabel="Contact Us"
        primaryPath={ROUTES.CONTACT}
        secondaryLabel={null}
        dark={false}
      />
    </>
  )
}
