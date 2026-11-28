import { useState } from 'react'
import { ArrowRight, Building2, CheckCircle2, ClipboardList, Compass, Landmark, Layers, Mail, MapPin, Phone, Route } from 'lucide-react'
import PageHero from '../../components/common/PageHero'
import CTASection from '../../components/common/CTASection'
import ScrollReveal from '../../components/common/ScrollReveal'
import { ROUTES } from '../../routes/routeConfig'
import { COMPANY } from '../../data/company'

const QUOTE_HERO_IMAGE = {
  src: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=1920&q=80&auto=format&fit=crop',
  alt: 'Construction and engineering project planning',
}

const PROJECT_TYPES = [
  { icon: Building2, label: 'Civil Construction' },
  { icon: Route, label: 'Road Construction' },
  { icon: Landmark, label: 'Bridge Construction' },
  { icon: Layers, label: 'PCC Work' },
  { icon: ClipboardList, label: 'Construction Management' },
  { icon: Compass, label: 'Architectural Planning' },
]

const INITIAL_QUOTE = {
  name: '',
  organisation: '',
  phone: '',
  email: '',
  projectType: 'Civil Construction',
  location: '',
  description: '',
}

export default function Quote() {
  const [formData, setFormData] = useState(INITIAL_QUOTE)
  const [submittedQuote, setSubmittedQuote] = useState(null)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setSubmittedQuote({ ...formData })
  }

  const handleReset = () => {
    setFormData(INITIAL_QUOTE)
    setSubmittedQuote(null)
  }

  const buildMailtoHref = (data) => {
    const subject = `New Quote Enquiry – RIGHT WAY COMMERCE: ${data.projectType}`
    const body = [
      `Recipient: ${COMPANY.legalName} (${COMPANY.email})`,
      `Registered Office: ${COMPANY.fullAddress}`,
      `Contact Numbers: ${COMPANY.phones.map((p) => p.number).join(', ')}`,
      '',
      `Name: ${data.name}`,
      `Organisation: ${data.organisation || 'Not provided'}`,
      `Phone: ${data.phone}`,
      `Email: ${data.email}`,
      `Service Area: ${data.projectType}`,
      `Location: ${data.location || 'Not provided'}`,
      '',
      'Project Description:',
      data.description,
    ].join('\n')
    return `mailto:${COMPANY.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  }

  return (
    <>
      <PageHero
        label="Project Enquiry"
        title="Get a Quote"
        subtitle="Share your construction or infrastructure project requirements with Right Way Commerce Private Limited."
        breadcrumbs={[
          { label: 'Home', path: ROUTES.HOME },
          { label: 'Get a Quote', path: ROUTES.QUOTE },
        ]}
        bgImage={QUOTE_HERO_IMAGE.src}
        bgAlt={QUOTE_HERO_IMAGE.alt}
      />

      <section className="page-section">
        <div className="container-site">
          <div className="max-w-3xl mx-auto">
            <ScrollReveal>
              {submittedQuote ? (
                <div className="bg-steel/10 border-x border-b border-steel/25 border-t-[3px] border-t-gold p-8 lg:p-12">
                  <div className="w-14 h-14 bg-navy flex items-center justify-center mb-6">
                    <CheckCircle2 size={24} className="text-gold" />
                  </div>
                  <p className="section-label">Quotation Request Prepared</p>
                  <h2 className="font-display font-bold text-navy text-2xl sm:text-3xl mb-3">
                    Thank you, {submittedQuote.name}.
                  </h2>
                  <p className="text-steel text-sm sm:text-base leading-relaxed mb-8">
                    Your quotation summary is ready below. Click &ldquo;Send via Email&rdquo; to dispatch this enquiry directly to {COMPANY.email}.
                  </p>

                  <dl className="bg-white border border-steel/25 divide-y divide-steel/15 mb-8 text-sm">
                    <div className="px-5 py-3.5 flex justify-between gap-4">
                      <dt className="text-steel">Service Area</dt>
                      <dd className="font-semibold text-navy">{submittedQuote.projectType}</dd>
                    </div>
                    {submittedQuote.organisation && (
                      <div className="px-5 py-3.5 flex justify-between gap-4">
                        <dt className="text-steel">Organisation</dt>
                        <dd className="font-semibold text-navy">{submittedQuote.organisation}</dd>
                      </div>
                    )}
                    {submittedQuote.location && (
                      <div className="px-5 py-3.5 flex justify-between gap-4">
                        <dt className="text-steel">Location</dt>
                        <dd className="font-semibold text-navy">{submittedQuote.location}</dd>
                      </div>
                    )}
                    <div className="px-5 py-3.5 flex justify-between gap-4">
                      <dt className="text-steel">Contact</dt>
                      <dd className="font-semibold text-navy">{submittedQuote.phone} · {submittedQuote.email}</dd>
                    </div>
                  </dl>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <a
                      href={buildMailtoHref(submittedQuote)}
                      className="btn-primary justify-center"
                    >
                      <Mail size={14} />
                      Send via Email
                    </a>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="btn-secondary justify-center"
                    >
                      Edit / New Enquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form className="space-y-8 border-x border-b border-steel/25 border-t-[3px] border-t-gold p-7 sm:p-10 bg-white" onSubmit={handleSubmit}>
                  <div>
                    <h3 className="font-display font-bold text-navy text-xl mb-5 pb-3 border-b border-steel/25">
                      Your Details
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label htmlFor="q-name" className="block text-xs font-semibold text-navy uppercase tracking-widest mb-2">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          id="q-name"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          required
                          minLength={2}
                          maxLength={120}
                          placeholder="Your full name"
                          className="w-full border border-steel/30 px-4 py-3 text-sm text-navy placeholder-steel/60 focus:outline-none focus:border-navy transition-colors"
                        />
                      </div>
                      <div>
                        <label htmlFor="q-org" className="block text-xs font-semibold text-navy uppercase tracking-widest mb-2">
                          Organisation
                        </label>
                        <input
                          type="text"
                          id="q-org"
                          name="organisation"
                          value={formData.organisation}
                          onChange={handleChange}
                          maxLength={160}
                          placeholder="Company / Organisation name"
                          className="w-full border border-steel/30 px-4 py-3 text-sm text-navy placeholder-steel/60 focus:outline-none focus:border-navy transition-colors"
                        />
                      </div>
                      <div>
                        <label htmlFor="q-phone" className="block text-xs font-semibold text-navy uppercase tracking-widest mb-2">
                          Phone Number *
                        </label>
                        <input
                          type="tel"
                          id="q-phone"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          required
                          maxLength={30}
                          placeholder="Your contact number"
                          className="w-full border border-steel/30 px-4 py-3 text-sm text-navy placeholder-steel/60 focus:outline-none focus:border-navy transition-colors"
                        />
                      </div>
                      <div>
                        <label htmlFor="q-email" className="block text-xs font-semibold text-navy uppercase tracking-widest mb-2">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          id="q-email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          required
                          maxLength={254}
                          placeholder="your@email.com"
                          className="w-full border border-steel/30 px-4 py-3 text-sm text-navy placeholder-steel/60 focus:outline-none focus:border-navy transition-colors"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-display font-bold text-navy text-xl mb-5 pb-3 border-b border-steel/25">
                      Service Area
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {PROJECT_TYPES.map(({ icon: Icon, label }) => {
                        const isChecked = formData.projectType === label
                        return (
                          <label
                            key={label}
                            className={`flex flex-col items-center gap-2 p-4 border cursor-pointer transition-colors text-center ${
                              isChecked
                                ? 'border-gold bg-gold/10'
                                : 'border-steel/30 hover:border-navy'
                            }`}
                          >
                            <input
                              type="radio"
                              name="projectType"
                              value={label}
                              checked={isChecked}
                              onChange={handleChange}
                              className="sr-only"
                            />
                            <Icon size={21} className={isChecked ? 'text-gold' : 'text-navy'} />
                            <span className="text-xs font-semibold text-navy">{label}</span>
                          </label>
                        )
                      })}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-display font-bold text-navy text-xl mb-5 pb-3 border-b border-steel/25">
                      Project Details
                    </h3>
                    <div className="space-y-5">
                      <div>
                        <label htmlFor="q-location" className="block text-xs font-semibold text-navy uppercase tracking-widest mb-2">
                          Project Location
                        </label>
                        <input
                          type="text"
                          id="q-location"
                          name="location"
                          value={formData.location}
                          onChange={handleChange}
                          maxLength={200}
                          placeholder="City, District, State"
                          className="w-full border border-steel/30 px-4 py-3 text-sm text-navy placeholder-steel/60 focus:outline-none focus:border-navy transition-colors"
                        />
                      </div>
                      <div>
                        <label htmlFor="q-desc" className="block text-xs font-semibold text-navy uppercase tracking-widest mb-2">
                          Project Description *
                        </label>
                        <textarea
                          id="q-desc"
                          name="description"
                          value={formData.description}
                          onChange={handleChange}
                          required
                          minLength={10}
                          maxLength={4000}
                          rows={5}
                          placeholder="Describe the project scope, requirements, timeline, and any other relevant details..."
                          className="w-full border border-steel/30 px-4 py-3 text-sm text-navy placeholder-steel/60 focus:outline-none focus:border-navy transition-colors resize-none"
                        />
                      </div>
                    </div>
                  </div>

                  <button type="submit" className="btn-primary w-full justify-center">
                    Prepare Quotation Enquiry
                    <ArrowRight size={14} />
                  </button>

                  <p className="text-xs text-steel text-center">
                    By submitting this form, you agree to be contacted by our team regarding your enquiry.
                  </p>
                </form>
              )}

              {/* Direct Corporate Contact Details */}
              <div className="mt-12 border border-steel/25 border-t-[3px] border-t-gold bg-white p-6 sm:p-8">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold mb-2">
                  Direct Corporate Contact
                </p>
                <h3 className="font-display font-bold text-navy text-lg mb-5">
                  {COMPANY.legalName}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm">
                  <div className="flex items-start gap-2.5">
                    <MapPin size={16} className="text-gold shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-navy mb-1">
                        Registered Office
                      </p>
                      <p className="text-steel text-xs leading-relaxed">
                        {COMPANY.fullAddress}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Mail size={16} className="text-gold shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-navy mb-1">
                        Official Email
                      </p>
                      <a
                        href={`mailto:${COMPANY.email}`}
                        className="text-navy text-xs font-medium hover:text-gold transition-colors break-all"
                      >
                        {COMPANY.email}
                      </a>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Phone size={16} className="text-gold shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-navy mb-1">
                        Mobile Numbers
                      </p>
                      <div className="flex flex-col gap-1">
                        {COMPANY.phones.map((item) => (
                          <a
                            key={item.number}
                            href={item.href}
                            className="text-navy text-xs font-medium hover:text-gold transition-colors"
                          >
                            {item.number}
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      <CTASection
        title="Have a Specific Requirement?"
        subtitle="For direct enquiries or corporate correspondence, use our Contact Us page."
        primaryLabel="Contact Us Directly"
        primaryPath={ROUTES.CONTACT}
        secondaryLabel={null}
      />
    </>
  )
}
