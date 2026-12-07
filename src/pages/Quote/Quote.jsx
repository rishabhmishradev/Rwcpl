import { useRef, useState } from 'react'
import { AlertCircle, ArrowRight, Building2, CheckCircle2, ClipboardList, Compass, Landmark, Layers, Loader2, Mail, MapPin, Phone, Route } from 'lucide-react'
import PageHero from '../../components/common/PageHero'
import CTASection from '../../components/common/CTASection'
import ScrollReveal from '../../components/common/ScrollReveal'
import { ROUTES } from '../../routes/routeConfig'
import { COMPANY } from '../../data/company'
import { PROJECT_MEDIA_BY_FOLDER } from '../../data/projectAssets'
import {
  EMAIL_INPUT_RE,
  focusFirstInvalidField,
  submitEnquiryNotification,
} from '../../utils/enquiryClient'

const QUOTE_HERO_IMAGE = {
  src: PROJECT_MEDIA_BY_FOLDER.pro13.cover,
  alt: 'Completed rural road construction project by RWCPL',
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

const QUOTE_FIELDS_ORDER = ['name', 'phone', 'email', 'description']

function validateQuoteField(field, value) {
  const trimmed = String(value || '').trim()
  switch (field) {
    case 'name':
      return trimmed.length < 2 ? 'Please enter your full name (minimum 2 characters).' : ''
    case 'phone': {
      const digits = trimmed.replace(/\D/g, '')
      return digits.length < 7 || digits.length > 15 ? 'Please enter a valid contact phone number.' : ''
    }
    case 'email':
      return !EMAIL_INPUT_RE.test(trimmed) ? 'Please enter a valid email address.' : ''
    case 'description':
      return trimmed.length < 10
        ? 'Please describe your project scope (minimum 10 characters).'
        : ''
    default:
      return ''
  }
}

function validateQuoteForm(values) {
  const errors = {}
  for (const field of QUOTE_FIELDS_ORDER) {
    const err = validateQuoteField(field, values[field])
    if (err) errors[field] = err
  }
  return errors
}

export default function Quote() {
  const [formData, setFormData] = useState(INITIAL_QUOTE)
  const [honeypot, setHoneypot] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submittedQuote, setSubmittedQuote] = useState(null)

  const formLoadedAtRef = useRef(Date.now())
  const fieldRefs = useRef({})

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (fieldErrors[name]) {
      const resolvedError = validateQuoteField(name, value)
      if (!resolvedError) {
        setFieldErrors((prev) => {
          const next = { ...prev }
          delete next[name]
          return next
        })
      }
    }
    if (submitError) setSubmitError('')
  }

  const handleBlur = (e) => {
    const { name, value } = e.target
    const err = validateQuoteField(name, value)
    setFieldErrors((prev) => {
      if (err) return { ...prev, [name]: err }
      if (!prev[name]) return prev
      const next = { ...prev }
      delete next[name]
      return next
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (isSubmitting) return

    const validationErrors = validateQuoteForm(formData)
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors)
      focusFirstInvalidField(QUOTE_FIELDS_ORDER, validationErrors, fieldRefs)
      return
    }

    setIsSubmitting(true)
    setSubmitError('')

    try {
      const result = await submitEnquiryNotification({
        formType: 'quote',
        fields: {
          name: formData.name.trim(),
          organisation: formData.organisation.trim(),
          phone: formData.phone.trim(),
          email: formData.email.trim(),
          projectType: formData.projectType,
          location: formData.location.trim(),
          description: formData.description.trim(),
        },
        honeypot,
        formLoadedAt: formLoadedAtRef.current,
      })

      setSubmittedQuote({
        ...formData,
        submissionDate: result.submissionDate,
      })
    } catch (err) {
      setSubmitError(
        err?.message ||
          'Unable to submit your quotation enquiry right now. Please try again.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleReset = () => {
    setFormData(INITIAL_QUOTE)
    setHoneypot('')
    setFieldErrors({})
    setSubmitError('')
    setSubmittedQuote(null)
    formLoadedAtRef.current = Date.now()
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
                <div className="bg-steel/10 border-x border-b border-steel/25 border-t-[3px] border-t-gold p-8 lg:p-12" role="status" aria-live="polite">
                  <div className="w-14 h-14 bg-navy flex items-center justify-center mb-6">
                    <CheckCircle2 size={24} className="text-gold" />
                  </div>
                  <p className="section-label">Quotation Request Sent</p>
                  <h2 className="font-display font-bold text-navy text-2xl sm:text-3xl mb-3">
                    Thank you, {submittedQuote.name}.
                  </h2>
                  <p className="text-steel text-sm sm:text-base leading-relaxed mb-8">
                    Your quotation enquiry has been delivered to our team. We will review your project scope and get back to you shortly.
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
                    {submittedQuote.submissionDate && (
                      <div className="px-5 py-3.5 flex justify-between gap-4">
                        <dt className="text-steel">Submitted</dt>
                        <dd className="font-semibold text-navy">{submittedQuote.submissionDate}</dd>
                      </div>
                    )}
                  </dl>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      type="button"
                      onClick={handleReset}
                      className="btn-primary justify-center"
                    >
                      Submit Another Enquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form className="space-y-8 border-x border-b border-steel/25 border-t-[3px] border-t-gold p-7 sm:p-10 bg-white" onSubmit={handleSubmit} noValidate>
                  {submitError && (
                    <div
                      role="alert"
                      className="p-4 border-l-4 border-red-700 bg-red-50 text-red-900 text-xs sm:text-sm flex items-start gap-2.5"
                    >
                      <AlertCircle size={16} className="shrink-0 mt-0.5" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <div className="sr-only" aria-hidden="true">
                    <label htmlFor="rw-quote-hp">Leave this field empty</label>
                    <input
                      type="text"
                      id="rw-quote-hp"
                      name="rw_hp_code"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                      tabIndex={-1}
                      autoComplete="new-password"
                      data-lpignore="true"
                      data-1p-ignore="true"
                    />
                  </div>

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
                          ref={(el) => { fieldRefs.current.name = el }}
                          type="text"
                          id="q-name"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          disabled={isSubmitting}
                          autoComplete="name"
                          required
                          minLength={2}
                          maxLength={120}
                          aria-invalid={Boolean(fieldErrors.name)}
                          aria-describedby={fieldErrors.name ? 'quote-name-error' : undefined}
                          placeholder="Your full name"
                          className="w-full border border-steel/30 px-4 py-3 text-sm text-navy placeholder-steel/60 focus:outline-none focus:border-navy transition-colors disabled:opacity-60"
                        />
                        {fieldErrors.name && (
                          <p id="quote-name-error" className="text-xs text-red-700 mt-1.5">
                            {fieldErrors.name}
                          </p>
                        )}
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
                          disabled={isSubmitting}
                          autoComplete="organization"
                          maxLength={160}
                          placeholder="Company / Organisation name"
                          className="w-full border border-steel/30 px-4 py-3 text-sm text-navy placeholder-steel/60 focus:outline-none focus:border-navy transition-colors disabled:opacity-60"
                        />
                      </div>
                      <div>
                        <label htmlFor="q-phone" className="block text-xs font-semibold text-navy uppercase tracking-widest mb-2">
                          Phone Number *
                        </label>
                        <input
                          ref={(el) => { fieldRefs.current.phone = el }}
                          type="tel"
                          id="q-phone"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          disabled={isSubmitting}
                          autoComplete="tel"
                          inputMode="tel"
                          required
                          maxLength={30}
                          aria-invalid={Boolean(fieldErrors.phone)}
                          aria-describedby={fieldErrors.phone ? 'quote-phone-error' : undefined}
                          placeholder="Your contact number"
                          className="w-full border border-steel/30 px-4 py-3 text-sm text-navy placeholder-steel/60 focus:outline-none focus:border-navy transition-colors disabled:opacity-60"
                        />
                        {fieldErrors.phone && (
                          <p id="quote-phone-error" className="text-xs text-red-700 mt-1.5">
                            {fieldErrors.phone}
                          </p>
                        )}
                      </div>
                      <div>
                        <label htmlFor="q-email" className="block text-xs font-semibold text-navy uppercase tracking-widest mb-2">
                          Email Address *
                        </label>
                        <input
                          ref={(el) => { fieldRefs.current.email = el }}
                          type="email"
                          id="q-email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          disabled={isSubmitting}
                          autoComplete="email"
                          autoCapitalize="none"
                          spellCheck={false}
                          required
                          maxLength={254}
                          aria-invalid={Boolean(fieldErrors.email)}
                          aria-describedby={fieldErrors.email ? 'quote-email-error' : undefined}
                          placeholder="your@email.com"
                          className="w-full border border-steel/30 px-4 py-3 text-sm text-navy placeholder-steel/60 focus:outline-none focus:border-navy transition-colors disabled:opacity-60"
                        />
                        {fieldErrors.email && (
                          <p id="quote-email-error" className="text-xs text-red-700 mt-1.5">
                            {fieldErrors.email}
                          </p>
                        )}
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
                              disabled={isSubmitting}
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
                          disabled={isSubmitting}
                          maxLength={200}
                          placeholder="City, District, State"
                          className="w-full border border-steel/30 px-4 py-3 text-sm text-navy placeholder-steel/60 focus:outline-none focus:border-navy transition-colors disabled:opacity-60"
                        />
                      </div>
                      <div>
                        <label htmlFor="q-desc" className="block text-xs font-semibold text-navy uppercase tracking-widest mb-2">
                          Project Description *
                        </label>
                        <textarea
                          ref={(el) => { fieldRefs.current.description = el }}
                          id="q-desc"
                          name="description"
                          value={formData.description}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          disabled={isSubmitting}
                          required
                          minLength={10}
                          maxLength={4000}
                          rows={5}
                          aria-invalid={Boolean(fieldErrors.description)}
                          aria-describedby={fieldErrors.description ? 'quote-desc-error' : undefined}
                          placeholder="Describe the project scope, requirements, timeline, and any other relevant details..."
                          className="w-full border border-steel/30 px-4 py-3 text-sm text-navy placeholder-steel/60 focus:outline-none focus:border-navy transition-colors resize-y disabled:opacity-60"
                        />
                        {fieldErrors.description && (
                          <p id="quote-desc-error" className="text-xs text-red-700 mt-1.5">
                            {fieldErrors.description}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn-primary w-full justify-center disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 size={15} className="animate-spin" />
                        <span>Sending Quotation Enquiry...</span>
                      </>
                    ) : (
                      <>
                        <span>Submit Quotation Enquiry</span>
                        <ArrowRight size={14} />
                      </>
                    )}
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
