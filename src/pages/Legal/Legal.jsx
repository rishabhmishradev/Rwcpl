import { Link } from 'react-router-dom'
import { ArrowRight, Building2, FileCheck2, Info, MapPin, User } from 'lucide-react'
import PageHero from '../../components/common/PageHero'
import CTASection from '../../components/common/CTASection'
import ScrollReveal from '../../components/common/ScrollReveal'
import DocumentRecordCard from '../../components/legal/DocumentRecordCard'
import { ROUTES } from '../../routes/routeConfig'
import { COMPANY } from '../../data/company'
import {
  LEGAL_HERO_IMAGE,
  LEGAL_PROFILE_ROWS,
  REGISTRATION_RECORDS,
  COMPLIANCE_NOTE,
} from '../../data/legalData'

// ─── SECTION 3 — COMPANY LEGAL PROFILE ────────────────────────────────────────
function CorporateInformationSection() {
  return (
    <section className="page-section border-b border-steel/20">
      <div className="container-site">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">

          {/* Left Column — Editorial Context */}
          <ScrollReveal className="lg:col-span-5">
            <p className="section-label">Legal Profile</p>
            <h2 className="section-title mb-5">Corporate Information</h2>
            <div className="divider-gold mb-6" />
            <p className="section-body mb-8">
              Verified corporate identification details for {COMPANY.legalName}, incorporated in {COMPANY.location} and engaged in construction and infrastructure activities.
            </p>

            {/* Quick Summary Plaques */}
            <div className="bg-navy text-white p-6 border-t-2 border-gold space-y-4">
              <div className="flex items-start gap-3">
                <Building2 size={17} className="text-gold shrink-0 mt-0.5" />
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold block">
                    Entity Status
                  </span>
                  <span className="text-sm font-medium text-white">
                    {COMPANY.companyType} · Est. {COMPANY.incorporatedYear}
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-3 pt-3 border-t border-white/10">
                <User size={17} className="text-gold shrink-0 mt-0.5" />
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold block">
                    Director
                  </span>
                  <span className="text-sm font-medium text-white">
                    {COMPANY.director}
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-3 pt-3 border-t border-white/10">
                <MapPin size={17} className="text-gold shrink-0 mt-0.5" />
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold block">
                    Registered Jurisdiction
                  </span>
                  <span className="text-sm font-medium text-white">
                    {COMPANY.location}
                  </span>
                </div>
              </div>
            </div>
          </ScrollReveal>

          {/* Right Column — Official Legal Profile Ledger */}
          <ScrollReveal delay={0.1} className="lg:col-span-7">
            <div className="border-x border-b border-steel/25 border-t-[3px] border-t-gold bg-white">
              <div className="bg-steel/10 px-6 sm:px-8 py-4 border-b border-steel/20 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-navy">
                  Official Entity Particulars
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-[0.15em] text-gold">
                  Verified Record
                </span>
              </div>

              <dl className="divide-y divide-steel/20">
                {LEGAL_PROFILE_ROWS.map((row) => (
                  <div
                    key={row.label}
                    className="px-6 sm:px-8 py-5 flex flex-col sm:flex-row sm:items-start justify-between gap-1.5 sm:gap-8"
                  >
                    <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-steel shrink-0 sm:w-44 pt-0.5">
                      {row.label}
                    </dt>
                    <dd className="text-sm sm:text-base font-semibold text-navy sm:text-right leading-relaxed">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  )
}

// ─── SECTION 4 & 5 — REGISTRATION & COMPLIANCE + DOCUMENT PRESENTATION ────────
function RegistrationComplianceSection() {
  return (
    <section className="page-section-alt border-b border-steel/20">
      <div className="container-site">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-end mb-14">
          <ScrollReveal className="lg:col-span-7">
            <p className="section-label">Verified Records</p>
            <h2 className="section-title mb-4">Registration &amp; Compliance</h2>
            <div className="divider-gold" />
          </ScrollReveal>

          <ScrollReveal delay={0.1} className="lg:col-span-5">
            <p className="section-body">
              Corporate incorporation and GST registration summaries presented from verified company-supplied records.
            </p>
          </ScrollReveal>
        </div>

        {/* Document Record Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {REGISTRATION_RECORDS.map((doc, idx) => (
            <ScrollReveal key={doc.id} delay={idx * 0.1}>
              <DocumentRecordCard doc={doc} />
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── SECTION 6 — COMPLIANCE NOTE BAND ─────────────────────────────────────────
function ComplianceNoteSection() {
  return (
    <section className="py-14 lg:py-16 bg-navy text-white border-b border-steel/30">
      <div className="container-site">
        <ScrollReveal>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border border-white/15 p-7 lg:p-9">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 border border-gold/60 flex items-center justify-center shrink-0">
                <Info size={18} className="text-gold" />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold mb-1.5">
                  Corporate Identification Notice
                </p>
                <p className="text-white/85 text-sm sm:text-base leading-relaxed">
                  {COMPLIANCE_NOTE}
                </p>
              </div>
            </div>

            <Link
              to={ROUTES.CERTIFICATES}
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-gold hover:text-white transition-colors shrink-0"
            >
              <FileCheck2 size={15} />
              <span>Certificates &amp; Documents</span>
              <ArrowRight size={13} />
            </Link>
          </div>
        </ScrollReveal>
      </div>
    </section>
  )
}

// ─── LEGAL & REGISTRATIONS PAGE ───────────────────────────────────────────────
export default function Legal() {
  return (
    <>
      {/* SECTION 2 — HERO SECTION */}
      <PageHero
        label="Legal & Registrations"
        title="Our Legal Identity. Our Corporate Foundation."
        subtitle="Explore the corporate registration and legal identity information of Right Way Commerce Private Limited."
        breadcrumbs={[
          { label: 'Home', path: ROUTES.HOME },
          { label: 'Legal & Registrations', path: ROUTES.LEGAL },
        ]}
        bgImage={LEGAL_HERO_IMAGE.src}
        bgAlt={LEGAL_HERO_IMAGE.alt}
      />

      {/* SECTION 3 — COMPANY LEGAL PROFILE */}
      <CorporateInformationSection />

      {/* SECTION 4 & 5 — REGISTRATION & DOCUMENT PRESENTATION */}
      <RegistrationComplianceSection />

      {/* SECTION 6 — COMPLIANCE NOTE */}
      <ComplianceNoteSection />

      {/* SECTION 7 — CTA SECTION */}
      <CTASection
        title="Need More Information?"
        subtitle="Contact Right Way Commerce Private Limited for company-related enquiries."
        primaryLabel="Contact Us"
        primaryPath={ROUTES.CONTACT}
        secondaryLabel={null}
        dark={false}
      />
    </>
  )
}
