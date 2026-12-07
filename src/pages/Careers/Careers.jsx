import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  FileText,
  HardHat,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Upload,
  X,
} from 'lucide-react'
import PageHero from '../../components/common/PageHero'
import ScrollReveal from '../../components/common/ScrollReveal'
import { COMPANY } from '../../data/company'
import { ROUTES } from '../../routes/routeConfig'
import introCivilEngineers from '../../assets/images/stock/intro-civil-engineers.jpg'
import { focusFirstInvalidField } from '../../utils/enquiryClient'
import {
  EMAIL_INPUT_RE,
  formatFileSize,
  submitCareerApplication,
  validateSelectedResumeFile,
} from '../../utils/careerClient'
import {
  CAREER_CATEGORIES,
  EXPERIENCE_LEVELS,
  MAX_RESUME_LABEL,
  RESUME_ACCEPT_ATTR,
} from '../../../shared/careersCatalog'

const CAREERS_HERO_IMAGE = {
  src: introCivilEngineers,
  alt: 'Civil engineers and construction workforce on infrastructure site',
}

const INITIAL_APPLICATION = {
  category: '',
  role: '',
  fullName: '',
  phone: '',
  email: '',
  currentCity: '',
  experience: '',
  qualifications: '',
  expectedCompensation: '',
  coverNote: '',
}

const CAREER_FIELDS_ORDER = [
  'category',
  'role',
  'fullName',
  'phone',
  'email',
  'currentCity',
  'experience',
  'coverNote',
]

function validateCareerField(field, value, context = {}) {
  const trimmed = String(value || '').trim()
  switch (field) {
    case 'category':
      return trimmed ? '' : 'Please select a job category.'
    case 'role':
      return trimmed ? '' : 'Please select a job role / sub-category.'
    case 'fullName':
      return trimmed.length < 2 ? 'Please enter your full name (minimum 2 characters).' : ''
    case 'phone': {
      const digits = trimmed.replace(/\D/g, '')
      return digits.length < 10 || digits.length > 15
        ? 'Please enter a valid 10-digit phone or WhatsApp number.'
        : ''
    }
    case 'email':
      return !EMAIL_INPUT_RE.test(trimmed) ? 'Please enter a valid email address.' : ''
    case 'currentCity':
      return trimmed.length < 2 ? 'Please enter your current city or district.' : ''
    case 'experience':
      return trimmed ? '' : 'Please select your total work experience.'
    case 'coverNote':
      if (!context.hasResume && trimmed.length < 10) {
        return 'Please attach your resume OR write at least 10 characters about your skills & experience.'
      }
      return ''
    default:
      return ''
  }
}

function validateCareerForm(values, resumeFile) {
  const errors = {}
  const context = { hasResume: Boolean(resumeFile) }
  for (const field of CAREER_FIELDS_ORDER) {
    const err = validateCareerField(field, values[field], context)
    if (err) errors[field] = err
  }
  return errors
}

export default function Careers() {
  const [activeBrowseCategory, setActiveBrowseCategory] = useState('all')
  const [formData, setFormData] = useState(INITIAL_APPLICATION)
  const [resumeFile, setResumeFile] = useState(null)
  const [resumeError, setResumeError] = useState('')
  const [honeypot, setHoneypot] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submittedApplication, setSubmittedApplication] = useState(null)

  const formLoadedAtRef = useRef(Date.now())
  const fieldRefs = useRef({})
  const fileInputRef = useRef(null)
  const formSectionRef = useRef(null)

  const selectedCategoryObj = useMemo(
    () => CAREER_CATEGORIES.find((cat) => cat.id === formData.category) || null,
    [formData.category]
  )

  const availableRoles = useMemo(
    () => (selectedCategoryObj ? selectedCategoryObj.roles : []),
    [selectedCategoryObj]
  )

  const selectedRoleObj = useMemo(
    () => availableRoles.find((role) => role.id === formData.role) || null,
    [availableRoles, formData.role]
  )

  const visibleCatalogCategories = useMemo(() => {
    if (activeBrowseCategory === 'all') return CAREER_CATEGORIES
    return CAREER_CATEGORIES.filter((cat) => cat.id === activeBrowseCategory)
  }, [activeBrowseCategory])

  const clearFieldError = (name) => {
    setFieldErrors((prev) => {
      if (!prev[name]) return prev
      const next = { ...prev }
      delete next[name]
      return next
    })
  }

  const handleCategoryChange = (e) => {
    const nextCategory = e.target.value
    setFormData((prev) => ({
      ...prev,
      category: nextCategory,
      role: '',
    }))
    clearFieldError('category')
    clearFieldError('role')
    if (submitError) setSubmitError('')
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (fieldErrors[name]) {
      const resolvedError = validateCareerField(name, value, { hasResume: Boolean(resumeFile) })
      if (!resolvedError) {
        clearFieldError(name)
      }
    }
    if (submitError) setSubmitError('')
  }

  const handleBlur = (e) => {
    const { name, value } = e.target
    const err = validateCareerField(name, value, { hasResume: Boolean(resumeFile) })
    setFieldErrors((prev) => {
      if (err) return { ...prev, [name]: err }
      if (!prev[name]) return prev
      const next = { ...prev }
      delete next[name]
      return next
    })
  }

  const handleResumeSelect = (e) => {
    const file = e.target.files?.[0] || null
    if (!file) return

    const check = validateSelectedResumeFile(file)
    if (!check.valid) {
      setResumeFile(null)
      setResumeError(check.error)
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }

    setResumeFile(file)
    setResumeError('')
    clearFieldError('coverNote')
    if (submitError) setSubmitError('')
  }

  const handleRemoveResume = () => {
    setResumeFile(null)
    setResumeError('')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleQuickApplyRole = (categoryId, roleId) => {
    setSubmittedApplication(null)
    setFormData((prev) => ({
      ...prev,
      category: categoryId,
      role: roleId,
    }))
    clearFieldError('category')
    clearFieldError('role')
    setSubmitError('')

    if (formSectionRef.current) {
      formSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
    setTimeout(() => {
      fieldRefs.current.fullName?.focus()
    }, 350)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (isSubmitting) return

    if (resumeError) {
      fileInputRef.current?.focus()
      return
    }

    const validationErrors = validateCareerForm(formData, resumeFile)
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors)
      focusFirstInvalidField(CAREER_FIELDS_ORDER, validationErrors, fieldRefs)
      return
    }

    setIsSubmitting(true)
    setSubmitError('')

    try {
      const result = await submitCareerApplication({
        application: {
          category: formData.category,
          role: formData.role,
          fullName: formData.fullName.trim(),
          phone: formData.phone.trim(),
          email: formData.email.trim(),
          currentCity: formData.currentCity.trim(),
          experience: formData.experience,
          qualifications: formData.qualifications.trim(),
          expectedCompensation: formData.expectedCompensation.trim(),
          coverNote: formData.coverNote.trim(),
        },
        resumeFile,
        honeypot,
        formLoadedAt: formLoadedAtRef.current,
      })

      setSubmittedApplication(result)
    } catch (err) {
      setSubmitError(
        err?.message ||
          'Unable to submit your career application right now. Please try again.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleReset = () => {
    setFormData(INITIAL_APPLICATION)
    setResumeFile(null)
    setResumeError('')
    setHoneypot('')
    setFieldErrors({})
    setSubmitError('')
    setSubmittedApplication(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
    formLoadedAtRef.current = Date.now()
  }

  return (
    <>
      <PageHero
        label="Careers at RWCPL"
        title="Build India's Infrastructure With Us."
        subtitle="Opportunities across corporate management, tendering & finance, civil engineering, site supervision, skilled trades, and heavy machinery operations."
        breadcrumbs={[
          { label: 'Home', path: ROUTES.HOME },
          { label: 'Careers', path: ROUTES.CAREERS },
        ]}
        bgImage={CAREERS_HERO_IMAGE.src}
        bgAlt={CAREERS_HERO_IMAGE.alt}
      />

      {/* Section 1 — Browse Career Categories & Construction Roles */}
      <section className="page-section-alt border-b border-steel/20">
        <div className="container-site">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-10">
            <ScrollReveal className="lg:col-span-7">
              <p className="section-label">Departments &amp; Trades</p>
              <h2 className="section-title mb-4">Roles Across Site &amp; Corporate Office</h2>
              <div className="divider-gold" />
            </ScrollReveal>
            <ScrollReveal delay={0.1} className="lg:col-span-5">
              <p className="section-body">
                Select any role below to pre-fill your application, or scroll down directly to choose your Category and Sub-Category and upload your resume.
              </p>
            </ScrollReveal>
          </div>

          {/* Category Filter Tabs */}
          <div className="flex flex-wrap gap-2 mb-8" role="tablist" aria-label="Career role categories">
            <button
              type="button"
              role="tab"
              aria-selected={activeBrowseCategory === 'all'}
              onClick={() => setActiveBrowseCategory('all')}
              className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider border transition-colors ${
                activeBrowseCategory === 'all'
                  ? 'bg-navy text-white border-navy'
                  : 'bg-white text-navy border-steel/30 hover:border-navy'
              }`}
            >
              All Categories ({CAREER_CATEGORIES.reduce((acc, c) => acc + c.roles.length, 0)})
            </button>
            {CAREER_CATEGORIES.map((category) => (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={activeBrowseCategory === category.id}
                onClick={() => setActiveBrowseCategory(category.id)}
                className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider border transition-colors ${
                  activeBrowseCategory === category.id
                    ? 'bg-navy text-white border-navy'
                    : 'bg-white text-navy border-steel/30 hover:border-navy'
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>

          {/* Roles Grid */}
          <div className="space-y-8">
            {visibleCatalogCategories.map((category) => (
              <div key={category.id} className="bg-white border border-steel/25 p-6 lg:p-8">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-5 mb-6 border-b border-steel/20">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold mb-1">
                      Category · {category.roles.length} Roles
                    </p>
                    <h3 className="font-display font-bold text-navy text-xl lg:text-2xl">
                      {category.name}
                    </h3>
                  </div>
                  <p className="text-xs sm:text-sm text-steel max-w-md">{category.summary}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {category.roles.map((role) => (
                    <div
                      key={role.id}
                      className="border border-steel/20 bg-offwhite/60 p-4 flex flex-col justify-between gap-4 hover:border-gold transition-colors"
                    >
                      <div>
                        <h4 className="font-display font-bold text-navy text-base mb-1.5">
                          {role.title}
                        </h4>
                        <p className="text-steel text-xs leading-relaxed">
                          {role.responsibility}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleQuickApplyRole(category.id, role.id)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-navy hover:text-gold transition-colors self-start"
                      >
                        Apply for Role
                        <ArrowRight size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 2 — Career Application & Resume Upload Form */}
      <section ref={formSectionRef} id="career-application-form" className="page-section scroll-mt-24">
        <div className="container-site">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">

            {/* Left Column — Hiring Info & HR Contact */}
            <ScrollReveal className="lg:col-span-4 space-y-6">
              <div>
                <p className="section-label">HR &amp; Recruitment</p>
                <h2 className="section-title mb-4">Submit Your Application</h2>
                <div className="divider-gold" />
              </div>

              <p className="section-body text-sm">
                Whether you are an experienced Project Manager, Civil Engineer, Tender/Finance specialist, or a skilled site technician (Plumber, Fitter, Electrician, Operator), share your details and resume directly with our hiring team.
              </p>

              <div className="bg-offwhite border border-steel/20 p-6 space-y-5">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 bg-navy flex items-center justify-center shrink-0">
                    <Briefcase size={15} className="text-gold" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-widest text-navy mb-1">
                      Direct HR Email Delivery
                    </div>
                    <p className="text-xs text-steel leading-relaxed">
                      Your form details and uploaded resume file are sent straight to our official recruitment inbox for review.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 bg-navy flex items-center justify-center shrink-0">
                    <HardHat size={15} className="text-gold" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-widest text-navy mb-1">
                      Supported Resumes
                    </div>
                    <p className="text-xs text-steel leading-relaxed">
                      Upload PDF, DOC, DOCX, JPG, or PNG (up to {MAX_RESUME_LABEL}). Skilled workers without a PDF can summarize their trade experience in the notes box.
                    </p>
                  </div>
                </div>
              </div>

              <div className="border-t border-steel/20 pt-5 space-y-3 text-xs text-steel">
                <div className="flex items-start gap-2.5">
                  <MapPin size={14} className="text-gold shrink-0 mt-0.5" />
                  <span>{COMPANY.fullAddress}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail size={14} className="text-gold shrink-0" />
                  <span>{COMPANY.email}</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Phone size={14} className="text-gold shrink-0 mt-0.5" />
                  <div className="flex flex-col gap-1">
                    {COMPANY.phones.map((item) => (
                      <a key={item.number} href={item.href} className="hover:text-navy transition-colors">
                        {item.number}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {/* Right Column — Application Form */}
            <ScrollReveal delay={0.08} className="lg:col-span-8">
              <div className="bg-offwhite border border-steel/20 p-6 sm:p-8 lg:p-10">
                {submittedApplication ? (
                  <div className="py-10 text-center" role="status" aria-live="polite">
                    <div className="w-14 h-14 bg-navy flex items-center justify-center mx-auto mb-5">
                      <CheckCircle2 size={26} className="text-gold" />
                    </div>
                    <p className="section-label mb-2">Application Submitted</p>
                    <h3 className="font-display text-2xl font-bold text-navy mb-3">
                      Thank you, {submittedApplication.applicantName}.
                    </h3>
                    <p className="text-steel text-sm mb-6 max-w-md mx-auto leading-relaxed">
                      Your application and details have been delivered to our HR &amp; recruitment team. A confirmation copy has also been sent to your email address.
                    </p>

                    <div className="bg-white border border-steel/20 p-5 text-left max-w-md mx-auto mb-7 space-y-2 text-xs">
                      <div className="flex justify-between gap-4 border-b border-steel/15 pb-2">
                        <span className="text-steel uppercase tracking-wider">Category</span>
                        <span className="text-navy font-semibold text-right">{submittedApplication.categoryName}</span>
                      </div>
                      <div className="flex justify-between gap-4 border-b border-steel/15 pb-2">
                        <span className="text-steel uppercase tracking-wider">Applied Role</span>
                        <span className="text-navy font-semibold text-right">{submittedApplication.roleTitle}</span>
                      </div>
                      <div className="flex justify-between gap-4 border-b border-steel/15 pb-2">
                        <span className="text-steel uppercase tracking-wider">Resume</span>
                        <span className="text-navy font-medium text-right">
                          {submittedApplication.resumeAttached
                            ? `Attached (${submittedApplication.resumeFilename})`
                            : 'Profile summary submitted'}
                        </span>
                      </div>
                      {submittedApplication.submissionDate && (
                        <div className="flex justify-between gap-4">
                          <span className="text-steel uppercase tracking-wider">Submitted</span>
                          <span className="text-navy font-medium text-right">{submittedApplication.submissionDate}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap justify-center gap-3">
                      <button type="button" onClick={handleReset} className="btn-primary">
                        Submit Another Application
                      </button>
                      <Link to={ROUTES.HOME} className="btn-outline">
                        Back to Home
                      </Link>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6" noValidate aria-labelledby="career-form-heading">
                    <div className="border-b border-steel/20 pb-4">
                      <p className="section-label mb-1">Online Career Form</p>
                      <h3 id="career-form-heading" className="font-display font-bold text-navy text-2xl">
                        Apply for a Position
                      </h3>
                    </div>

                    {submitError && (
                      <div
                        role="alert"
                        className="border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900 flex items-start gap-2.5"
                      >
                        <AlertCircle size={17} className="text-red-700 shrink-0 mt-0.5" />
                        <span>{submitError}</span>
                      </div>
                    )}

                    {/* Honeypot field isolated off-screen to avoid browser autofill false positives */}
                    <div
                      aria-hidden="true"
                      style={{
                        position: 'absolute',
                        left: '-9999px',
                        width: '1px',
                        height: '1px',
                        overflow: 'hidden',
                      }}
                    >
                      <label htmlFor="career-hp">Leave this blank</label>
                      <input
                        id="career-hp"
                        name="_hp"
                        type="text"
                        tabIndex={-1}
                        autoComplete="new-password"
                        value={honeypot}
                        onChange={(e) => setHoneypot(e.target.value)}
                      />
                    </div>

                    {/* Role Selection Fieldset */}
                    <fieldset className="space-y-4">
                      <legend className="text-xs font-bold uppercase tracking-[0.18em] text-gold mb-1">
                        1. Position Selection (Category &amp; Sub-Category)
                      </legend>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                          <label htmlFor="career-category" className="block text-xs font-semibold text-navy uppercase tracking-widest mb-2">
                            Job Category *
                          </label>
                          <select
                            ref={(el) => { fieldRefs.current.category = el }}
                            id="career-category"
                            name="category"
                            value={formData.category}
                            onChange={handleCategoryChange}
                            onBlur={handleBlur}
                            disabled={isSubmitting}
                            required
                            aria-invalid={Boolean(fieldErrors.category)}
                            aria-describedby={fieldErrors.category ? 'career-category-error' : undefined}
                            className="w-full border border-steel/30 bg-white px-4 py-3 text-sm text-navy focus:outline-none focus:border-navy transition-colors disabled:opacity-60"
                          >
                            <option value="">Select Job Category...</option>
                            {CAREER_CATEGORIES.map((category) => (
                              <option key={category.id} value={category.id}>
                                {category.name}
                              </option>
                            ))}
                          </select>
                          {fieldErrors.category && (
                            <p id="career-category-error" className="text-xs text-red-700 mt-1.5">
                              {fieldErrors.category}
                            </p>
                          )}
                        </div>

                        <div>
                          <label htmlFor="career-role" className="block text-xs font-semibold text-navy uppercase tracking-widest mb-2">
                            Job Role / Sub-Category *
                          </label>
                          <select
                            ref={(el) => { fieldRefs.current.role = el }}
                            id="career-role"
                            name="role"
                            value={formData.role}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            disabled={isSubmitting || !formData.category}
                            required
                            aria-invalid={Boolean(fieldErrors.role)}
                            aria-describedby={fieldErrors.role ? 'career-role-error' : undefined}
                            className="w-full border border-steel/30 bg-white px-4 py-3 text-sm text-navy focus:outline-none focus:border-navy transition-colors disabled:opacity-60 disabled:bg-steel/10"
                          >
                            <option value="">
                              {formData.category ? 'Select Job Role...' : 'Choose Job Category First'}
                            </option>
                            {availableRoles.map((role) => (
                              <option key={role.id} value={role.id}>
                                {role.title}
                              </option>
                            ))}
                          </select>
                          {fieldErrors.role && (
                            <p id="career-role-error" className="text-xs text-red-700 mt-1.5">
                              {fieldErrors.role}
                            </p>
                          )}
                        </div>
                      </div>

                      {selectedRoleObj && (
                        <div className="bg-white border-l-4 border-gold border border-steel/20 px-4 py-3 text-xs text-navy">
                          <span className="font-semibold uppercase tracking-wider text-gold mr-2">
                            Role Overview:
                          </span>
                          <span className="text-steel">{selectedRoleObj.responsibility}</span>
                        </div>
                      )}
                    </fieldset>

                    {/* Candidate Contact Details Fieldset */}
                    <fieldset className="space-y-4 pt-2 border-t border-steel/20">
                      <legend className="text-xs font-bold uppercase tracking-[0.18em] text-gold pt-2 mb-1">
                        2. Candidate Details
                      </legend>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                          <label htmlFor="career-fullName" className="block text-xs font-semibold text-navy uppercase tracking-widest mb-2">
                            Full Name *
                          </label>
                          <input
                            ref={(el) => { fieldRefs.current.fullName = el }}
                            type="text"
                            id="career-fullName"
                            name="fullName"
                            value={formData.fullName}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            disabled={isSubmitting}
                            autoComplete="name"
                            required
                            minLength={2}
                            maxLength={120}
                            aria-invalid={Boolean(fieldErrors.fullName)}
                            aria-describedby={fieldErrors.fullName ? 'career-name-error' : undefined}
                            placeholder="Your full name"
                            className="w-full border border-steel/30 bg-white px-4 py-3 text-sm text-navy placeholder-steel/60 focus:outline-none focus:border-navy transition-colors disabled:opacity-60"
                          />
                          {fieldErrors.fullName && (
                            <p id="career-name-error" className="text-xs text-red-700 mt-1.5">
                              {fieldErrors.fullName}
                            </p>
                          )}
                        </div>

                        <div>
                          <label htmlFor="career-phone" className="block text-xs font-semibold text-navy uppercase tracking-widest mb-2">
                            Mobile / WhatsApp Number *
                          </label>
                          <input
                            ref={(el) => { fieldRefs.current.phone = el }}
                            type="tel"
                            id="career-phone"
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
                            aria-describedby={fieldErrors.phone ? 'career-phone-error' : undefined}
                            placeholder="+91 98765 43210"
                            className="w-full border border-steel/30 bg-white px-4 py-3 text-sm text-navy placeholder-steel/60 focus:outline-none focus:border-navy transition-colors disabled:opacity-60"
                          />
                          {fieldErrors.phone && (
                            <p id="career-phone-error" className="text-xs text-red-700 mt-1.5">
                              {fieldErrors.phone}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                          <label htmlFor="career-email" className="block text-xs font-semibold text-navy uppercase tracking-widest mb-2">
                            Email Address *
                          </label>
                          <input
                            ref={(el) => { fieldRefs.current.email = el }}
                            type="email"
                            id="career-email"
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
                            aria-describedby={fieldErrors.email ? 'career-email-error' : undefined}
                            placeholder="your@email.com"
                            className="w-full border border-steel/30 bg-white px-4 py-3 text-sm text-navy placeholder-steel/60 focus:outline-none focus:border-navy transition-colors disabled:opacity-60"
                          />
                          {fieldErrors.email && (
                            <p id="career-email-error" className="text-xs text-red-700 mt-1.5">
                              {fieldErrors.email}
                            </p>
                          )}
                        </div>

                        <div>
                          <label htmlFor="career-city" className="block text-xs font-semibold text-navy uppercase tracking-widest mb-2">
                            Current City / District *
                          </label>
                          <input
                            ref={(el) => { fieldRefs.current.currentCity = el }}
                            type="text"
                            id="career-city"
                            name="currentCity"
                            value={formData.currentCity}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            disabled={isSubmitting}
                            autoComplete="address-level2"
                            required
                            minLength={2}
                            maxLength={120}
                            aria-invalid={Boolean(fieldErrors.currentCity)}
                            aria-describedby={fieldErrors.currentCity ? 'career-city-error' : undefined}
                            placeholder="e.g., Ranchi, Jharkhand"
                            className="w-full border border-steel/30 bg-white px-4 py-3 text-sm text-navy placeholder-steel/60 focus:outline-none focus:border-navy transition-colors disabled:opacity-60"
                          />
                          {fieldErrors.currentCity && (
                            <p id="career-city-error" className="text-xs text-red-700 mt-1.5">
                              {fieldErrors.currentCity}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        <div>
                          <label htmlFor="career-experience" className="block text-xs font-semibold text-navy uppercase tracking-widest mb-2">
                            Total Experience *
                          </label>
                          <select
                            ref={(el) => { fieldRefs.current.experience = el }}
                            id="career-experience"
                            name="experience"
                            value={formData.experience}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            disabled={isSubmitting}
                            required
                            aria-invalid={Boolean(fieldErrors.experience)}
                            aria-describedby={fieldErrors.experience ? 'career-exp-error' : undefined}
                            className="w-full border border-steel/30 bg-white px-4 py-3 text-sm text-navy focus:outline-none focus:border-navy transition-colors disabled:opacity-60"
                          >
                            <option value="">Select Experience...</option>
                            {EXPERIENCE_LEVELS.map((level) => (
                              <option key={level} value={level}>
                                {level}
                              </option>
                            ))}
                          </select>
                          {fieldErrors.experience && (
                            <p id="career-exp-error" className="text-xs text-red-700 mt-1.5">
                              {fieldErrors.experience}
                            </p>
                          )}
                        </div>

                        <div>
                          <label htmlFor="career-qualifications" className="block text-xs font-semibold text-navy uppercase tracking-widest mb-2">
                            Qualification / Trade Cert.
                          </label>
                          <input
                            type="text"
                            id="career-qualifications"
                            name="qualifications"
                            value={formData.qualifications}
                            onChange={handleChange}
                            disabled={isSubmitting}
                            maxLength={160}
                            placeholder="e.g., B.Tech Civil, ITI Fitter"
                            className="w-full border border-steel/30 bg-white px-4 py-3 text-sm text-navy placeholder-steel/60 focus:outline-none focus:border-navy transition-colors disabled:opacity-60"
                          />
                        </div>

                        <div>
                          <label htmlFor="career-comp" className="block text-xs font-semibold text-navy uppercase tracking-widest mb-2">
                            Expected Salary / Rate
                          </label>
                          <input
                            type="text"
                            id="career-comp"
                            name="expectedCompensation"
                            value={formData.expectedCompensation}
                            onChange={handleChange}
                            disabled={isSubmitting}
                            maxLength={80}
                            placeholder="e.g., 25,000 / month"
                            className="w-full border border-steel/30 bg-white px-4 py-3 text-sm text-navy placeholder-steel/60 focus:outline-none focus:border-navy transition-colors disabled:opacity-60"
                          />
                        </div>
                      </div>
                    </fieldset>

                    {/* Resume Upload & Cover Note Fieldset */}
                    <fieldset className="space-y-4 pt-2 border-t border-steel/20">
                      <legend className="text-xs font-bold uppercase tracking-[0.18em] text-gold pt-2 mb-1">
                        3. Resume &amp; Skills Summary
                      </legend>

                      <div>
                        <label htmlFor="career-resume" className="block text-xs font-semibold text-navy uppercase tracking-widest mb-2">
                          Upload Resume / Bio-Data (PDF, DOC, DOCX, JPG, PNG · Max {MAX_RESUME_LABEL})
                        </label>

                        <input
                          ref={fileInputRef}
                          id="career-resume"
                          name="resume"
                          type="file"
                          accept={RESUME_ACCEPT_ATTR}
                          onChange={handleResumeSelect}
                          disabled={isSubmitting}
                          aria-invalid={Boolean(resumeError)}
                          aria-describedby={resumeError ? 'career-resume-error' : 'career-resume-help'}
                          className="sr-only"
                        />

                        {resumeFile ? (
                          <div className="bg-white border border-navy/30 px-4 py-3.5 flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-9 h-9 bg-navy/5 border border-navy/15 flex items-center justify-center shrink-0">
                                <FileText size={18} className="text-gold" />
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-navy truncate">
                                  {resumeFile.name}
                                </p>
                                <p className="text-xs text-steel">
                                  {formatFileSize(resumeFile.size)} · Ready to attach in email
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                disabled={isSubmitting}
                                className="px-3 py-1.5 border border-steel/30 text-xs font-semibold text-navy hover:border-navy transition-colors"
                              >
                                Replace
                              </button>
                              <button
                                type="button"
                                onClick={handleRemoveResume}
                                disabled={isSubmitting}
                                aria-label="Remove selected resume"
                                className="p-1.5 border border-red-200 text-red-700 hover:bg-red-50 transition-colors"
                              >
                                <X size={15} />
                              </button>
                            </div>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isSubmitting}
                            className="w-full border border-dashed border-steel/50 bg-white hover:border-navy px-5 py-6 text-center transition-colors group disabled:opacity-60"
                          >
                            <Upload size={22} className="text-gold mx-auto mb-2 group-hover:scale-105 transition-transform" />
                            <p className="text-sm font-semibold text-navy mb-1">
                              Click to Choose Your Resume / CV File
                            </p>
                            <p id="career-resume-help" className="text-xs text-steel">
                              Accepted formats: PDF, DOC, DOCX, JPG, PNG (Maximum {MAX_RESUME_LABEL})
                            </p>
                          </button>
                        )}

                        {resumeError && (
                          <p id="career-resume-error" className="text-xs text-red-700 mt-1.5">
                            {resumeError}
                          </p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="career-coverNote" className="block text-xs font-semibold text-navy uppercase tracking-widest mb-2">
                          Experience Summary / Skills Note {resumeFile ? '(Optional)' : '*'}
                        </label>
                        <textarea
                          ref={(el) => { fieldRefs.current.coverNote = el }}
                          id="career-coverNote"
                          name="coverNote"
                          value={formData.coverNote}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          disabled={isSubmitting}
                          rows={4}
                          maxLength={3000}
                          required={!resumeFile}
                          aria-invalid={Boolean(fieldErrors.coverNote)}
                          aria-describedby={fieldErrors.coverNote ? 'career-note-error' : undefined}
                          placeholder="Mention your past projects (Road, Bridge, Building), trade skills, licenses, or notice period..."
                          className="w-full border border-steel/30 bg-white px-4 py-3 text-sm text-navy placeholder-steel/60 focus:outline-none focus:border-navy transition-colors resize-y disabled:opacity-60"
                        />
                        {fieldErrors.coverNote && (
                          <p id="career-note-error" className="text-xs text-red-700 mt-1.5">
                            {fieldErrors.coverNote}
                          </p>
                        )}
                      </div>
                    </fieldset>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="btn-primary w-full justify-center disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 size={15} className="animate-spin" />
                          <span>Submitting Application &amp; Resume...</span>
                        </>
                      ) : (
                        <>
                          <span>Submit Career Application</span>
                          <ArrowRight size={14} />
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>
    </>
  )
}
