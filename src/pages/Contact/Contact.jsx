import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertCircle, ArrowRight, Briefcase, Building2, CheckCircle2, Loader2, Mail, MapPin, Phone, Scale } from 'lucide-react'
import PageHero from '../../components/common/PageHero'
import ScrollReveal, { revealVariants } from '../../components/common/ScrollReveal'
import { COMPANY } from '../../data/company'
import { ROUTES } from '../../routes/routeConfig'
import {
  EMAIL_INPUT_RE,
  focusFirstInvalidField,
  submitEnquiryNotification,
} from '../../utils/enquiryClient'

const CONTACT_HERO_IMAGE = {
  src: 'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=1920&q=80&auto=format&fit=crop',
  alt: 'Corporate infrastructure building',
}

const INITIAL_FORM = {
  name: '',
  phone: '',
  email: '',
  subject: '',
  message: '',
}

const CONTACT_FIELDS_ORDER = ['name', 'phone', 'email', 'subject', 'message']

function validateContactField(field, value) {
  const trimmed = String(value || '').trim()
  switch (field) {
    case 'name':
      return trimmed.length < 2 ? 'Please enter your full name (minimum 2 characters).' : ''
    case 'phone': {
      if (!trimmed) return ''
      const digits = trimmed.replace(/\D/g, '')
      return digits.length < 7 || digits.length > 15 ? 'Please enter a valid phone number.' : ''
    }
    case 'email':
      return !EMAIL_INPUT_RE.test(trimmed) ? 'Please enter a valid email address.' : ''
    case 'subject':
      return trimmed.length < 2 ? 'Please enter a subject for your enquiry.' : ''
    case 'message':
      return trimmed.length < 10 ? 'Please enter a message of at least 10 characters.' : ''
    default:
      return ''
  }
}

function validateContactForm(values) {
  const errors = {}
  for (const field of CONTACT_FIELDS_ORDER) {
    const err = validateContactField(field, values[field])
    if (err) errors[field] = err
  }
  return errors
}

export default function Contact() {
  const [formData, setFormData] = useState(INITIAL_FORM)
  const [honeypot, setHoneypot] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submittedData, setSubmittedData] = useState(null)

  const formLoadedAtRef = useRef(Date.now())
  const fieldRefs = useRef({})

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (fieldErrors[name]) {
      const resolvedError = validateContactField(name, value)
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
    const err = validateContactField(name, value)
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

    const validationErrors = validateContactForm(formData)
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors)
      focusFirstInvalidField(CONTACT_FIELDS_ORDER, validationErrors, fieldRefs)
      return
    }

    setIsSubmitting(true)
    setSubmitError('')

    try {
      const result = await submitEnquiryNotification({
        formType: 'contact',
        fields: {
          name: formData.name.trim(),
          phone: formData.phone.trim(),
          email: formData.email.trim(),
          subject: formData.subject.trim(),
          message: formData.message.trim(),
        },
        honeypot,
        formLoadedAt: formLoadedAtRef.current,
      })

      setSubmittedData({
        ...formData,
        submissionDate: result.submissionDate,
      })
    } catch (err) {
      setSubmitError(
        err?.message ||
          'Unable to send your enquiry right now. Please try again.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleReset = () => {
    setFormData(INITIAL_FORM)
    setHoneypot('')
    setFieldErrors({})
    setSubmitError('')
    setSubmittedData(null)
    formLoadedAtRef.current = Date.now()
  }

  return (
    <>
      <PageHero
        label="Contact Us"
        title="Connect With Our Team."
        subtitle="Reach out to Right Way Commerce Private Limited for project discussions, corporate documentation enquiries, or general correspondence."
        breadcrumbs={[
          { label: 'Home', path: ROUTES.HOME },
          { label: 'Contact Us', path: ROUTES.CONTACT },
        ]}
        bgImage={CONTACT_HERO_IMAGE.src}
        bgAlt={CONTACT_HERO_IMAGE.alt}
      />

      <section className="page-section overflow-hidden">
        <div className="container-site">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">

            {/* Info Column */}
            <ScrollReveal variant={revealVariants.slideLeft} className="lg:col-span-5">
              <p className="section-label">Registered Office</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-navy mb-5">
                How to Reach Us
              </h2>
              <div className="divider-gold mb-8" />

              <ul className="space-y-6 mb-10">
                <li className="flex items-start gap-4">
                  <div className="w-11 h-11 bg-navy flex items-center justify-center shrink-0">
                    <Building2 size={18} className="text-gold" />
                  </div>
                  <div>
                    <p className="font-semibold text-navy text-sm mb-1">Corporate Entity</p>
                    <p className="text-steel text-sm leading-relaxed">
                      {COMPANY.legalName}
                      <br />
                      {COMPANY.companyType} · Est. {COMPANY.incorporatedYear}
                    </p>
                  </div>
                </li>

                <li className="flex items-start gap-4">
                  <div className="w-11 h-11 bg-navy flex items-center justify-center shrink-0">
                    <MapPin size={18} className="text-gold" />
                  </div>
                  <div>
                    <p className="font-semibold text-navy text-sm mb-1">Registered Office Address</p>
                    <p className="text-steel text-sm leading-relaxed">
                      {COMPANY.fullAddress}
                    </p>
                  </div>
                </li>

                <li className="flex items-start gap-4">
                  <div className="w-11 h-11 bg-navy flex items-center justify-center shrink-0">
                    <Mail size={18} className="text-gold" />
                  </div>
                  <div>
                    <p className="font-semibold text-navy text-sm mb-1">Email Address</p>
                    <a
                      href={`mailto:${COMPANY.email}`}
                      className="text-navy text-sm font-medium hover:text-gold transition-colors break-all"
                    >
                      {COMPANY.email}
                    </a>
                  </div>
                </li>

                <li className="flex items-start gap-4">
                  <div className="w-11 h-11 bg-navy flex items-center justify-center shrink-0">
                    <Phone size={18} className="text-gold" />
                  </div>
                  <div>
                    <p className="font-semibold text-navy text-sm mb-1">Phone Numbers</p>
                    <div className="flex flex-col gap-1.5">
                      {COMPANY.phones.map((item) => (
                        <a
                          key={item.number}
                          href={item.href}
                          className="text-navy text-sm font-medium hover:text-gold transition-colors"
                        >
                          {item.number}
                        </a>
                      ))}
                    </div>
                  </div>
                </li>
              </ul>

              <div className="flex flex-wrap gap-3">
                <Link to={ROUTES.QUOTE} className="btn-primary group justify-center">
                  Get a Quote
                  <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
                </Link>
                <Link to={ROUTES.CAREERS} className="btn-secondary justify-center">
                  <Briefcase size={14} />
                  Careers &amp; Jobs
                </Link>
                <Link to={ROUTES.LEGAL} className="btn-secondary justify-center">
                  <Scale size={14} />
                  Legal &amp; Registrations
                </Link>
              </div>
            </ScrollReveal>

            {/* Form Column */}
            <ScrollReveal variant={revealVariants.slideRight} delay={0.1} className="lg:col-span-7">
              <div className="bg-steel/10 border-x border-b border-steel/25 border-t-[3px] border-t-gold p-8 lg:p-11">
                {submittedData ? (
                  <div className="py-6" role="status" aria-live="polite">
                    <div className="w-14 h-14 bg-navy flex items-center justify-center mb-6">
                      <CheckCircle2 size={24} className="text-gold" />
                    </div>
                    <p className="section-label">Enquiry Sent</p>
                    <h3 className="font-display font-bold text-navy text-2xl sm:text-3xl mb-3">
                      Thank you, {submittedData.name}.
                    </h3>
                    <p className="text-steel text-sm sm:text-base leading-relaxed mb-6">
                      Your message has been delivered to our enquiry team. We will respond via email or phone shortly.
                    </p>

                    <div className="bg-white border border-steel/25 p-5 mb-7 space-y-2 text-sm">
                      <div className="flex justify-between gap-4 border-b border-steel/15 pb-2">
                        <span className="text-steel">Subject</span>
                        <span className="font-semibold text-navy text-right">{submittedData.subject}</span>
                      </div>
                      <div className="flex justify-between gap-4 border-b border-steel/15 pb-2">
                        <span className="text-steel">Email</span>
                        <span className="font-semibold text-navy text-right">{submittedData.email}</span>
                      </div>
                      {submittedData.phone && (
                        <div className="flex justify-between gap-4 border-b border-steel/15 pb-2">
                          <span className="text-steel">Phone</span>
                          <span className="font-semibold text-navy text-right">{submittedData.phone}</span>
                        </div>
                      )}
                      {submittedData.submissionDate && (
                        <div className="flex justify-between gap-4">
                          <span className="text-steel">Submitted</span>
                          <span className="font-semibold text-navy text-right">{submittedData.submissionDate}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3">
                      <button
                        type="button"
                        onClick={handleReset}
                        className="btn-primary justify-center"
                      >
                        Send Another Message
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="section-label">Direct Enquiry</p>
                    <h3 className="font-display font-bold text-navy text-2xl mb-6">
                      Send Us a Message
                    </h3>

                    {submitError && (
                      <div
                        role="alert"
                        className="mb-5 p-4 border-l-4 border-red-700 bg-red-50 text-red-900 text-xs sm:text-sm flex items-start gap-2.5"
                      >
                        <AlertCircle size={16} className="shrink-0 mt-0.5" />
                        <span>{submitError}</span>
                      </div>
                    )}

                    <form className="space-y-5" onSubmit={handleSubmit} noValidate>
                      <div className="sr-only" aria-hidden="true">
                        <label htmlFor="rw-contact-hp">Leave this field empty</label>
                        <input
                          type="text"
                          id="rw-contact-hp"
                          name="rw_hp_code"
                          value={honeypot}
                          onChange={(e) => setHoneypot(e.target.value)}
                          tabIndex={-1}
                          autoComplete="new-password"
                          data-lpignore="true"
                          data-1p-ignore="true"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="name" className="block text-xs font-semibold text-navy uppercase tracking-widest mb-2">
                            Full Name *
                          </label>
                          <input
                            ref={(el) => { fieldRefs.current.name = el }}
                            type="text"
                            id="name"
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
                            aria-describedby={fieldErrors.name ? 'contact-name-error' : undefined}
                            placeholder="Your full name"
                            className="w-full border border-steel/30 bg-white px-4 py-3 text-sm text-navy placeholder-steel/60 focus:outline-none focus:border-navy transition-colors disabled:opacity-60"
                          />
                          {fieldErrors.name && (
                            <p id="contact-name-error" className="text-xs text-red-700 mt-1.5">
                              {fieldErrors.name}
                            </p>
                          )}
                        </div>
                        <div>
                          <label htmlFor="phone" className="block text-xs font-semibold text-navy uppercase tracking-widest mb-2">
                            Phone Number
                          </label>
                          <input
                            ref={(el) => { fieldRefs.current.phone = el }}
                            type="tel"
                            id="phone"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            disabled={isSubmitting}
                            autoComplete="tel"
                            inputMode="tel"
                            maxLength={30}
                            aria-invalid={Boolean(fieldErrors.phone)}
                            aria-describedby={fieldErrors.phone ? 'contact-phone-error' : undefined}
                            placeholder="Your phone number"
                            className="w-full border border-steel/30 bg-white px-4 py-3 text-sm text-navy placeholder-steel/60 focus:outline-none focus:border-navy transition-colors disabled:opacity-60"
                          />
                          {fieldErrors.phone && (
                            <p id="contact-phone-error" className="text-xs text-red-700 mt-1.5">
                              {fieldErrors.phone}
                            </p>
                          )}
                        </div>
                      </div>

                      <div>
                        <label htmlFor="email" className="block text-xs font-semibold text-navy uppercase tracking-widest mb-2">
                          Email Address *
                        </label>
                        <input
                          ref={(el) => { fieldRefs.current.email = el }}
                          type="email"
                          id="email"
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
                          aria-describedby={fieldErrors.email ? 'contact-email-error' : undefined}
                          placeholder="your@email.com"
                          className="w-full border border-steel/30 bg-white px-4 py-3 text-sm text-navy placeholder-steel/60 focus:outline-none focus:border-navy transition-colors disabled:opacity-60"
                        />
                        {fieldErrors.email && (
                          <p id="contact-email-error" className="text-xs text-red-700 mt-1.5">
                            {fieldErrors.email}
                          </p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="subject" className="block text-xs font-semibold text-navy uppercase tracking-widest mb-2">
                          Subject *
                        </label>
                        <input
                          ref={(el) => { fieldRefs.current.subject = el }}
                          type="text"
                          id="subject"
                          name="subject"
                          value={formData.subject}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          disabled={isSubmitting}
                          required
                          minLength={2}
                          maxLength={200}
                          aria-invalid={Boolean(fieldErrors.subject)}
                          aria-describedby={fieldErrors.subject ? 'contact-subject-error' : undefined}
                          placeholder="Enquiry subject"
                          className="w-full border border-steel/30 bg-white px-4 py-3 text-sm text-navy placeholder-steel/60 focus:outline-none focus:border-navy transition-colors disabled:opacity-60"
                        />
                        {fieldErrors.subject && (
                          <p id="contact-subject-error" className="text-xs text-red-700 mt-1.5">
                            {fieldErrors.subject}
                          </p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="message" className="block text-xs font-semibold text-navy uppercase tracking-widest mb-2">
                          Message *
                        </label>
                        <textarea
                          ref={(el) => { fieldRefs.current.message = el }}
                          id="message"
                          name="message"
                          value={formData.message}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          disabled={isSubmitting}
                          required
                          minLength={10}
                          maxLength={4000}
                          rows={5}
                          aria-invalid={Boolean(fieldErrors.message)}
                          aria-describedby={fieldErrors.message ? 'contact-message-error' : undefined}
                          placeholder="Describe your requirement..."
                          className="w-full border border-steel/30 bg-white px-4 py-3 text-sm text-navy placeholder-steel/60 focus:outline-none focus:border-navy transition-colors resize-y disabled:opacity-60"
                        />
                        {fieldErrors.message && (
                          <p id="contact-message-error" className="text-xs text-red-700 mt-1.5">
                            {fieldErrors.message}
                          </p>
                        )}
                      </div>

                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="btn-primary w-full justify-center disabled:opacity-70 disabled:cursor-not-allowed"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 size={15} className="animate-spin" />
                            <span>Sending Enquiry...</span>
                          </>
                        ) : (
                          <>
                            <span>Send Enquiry</span>
                            <ArrowRight size={14} />
                          </>
                        )}
                      </button>
                    </form>
                  </>
                )}
              </div>
            </ScrollReveal>

          </div>
        </div>
      </section>
    </>
  )
}
