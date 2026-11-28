import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Building2, CheckCircle2, Mail, MapPin, Phone, Scale } from 'lucide-react'
import PageHero from '../../components/common/PageHero'
import ScrollReveal, { revealVariants } from '../../components/common/ScrollReveal'
import { COMPANY } from '../../data/company'
import { ROUTES } from '../../routes/routeConfig'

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

export default function Contact() {
  const [formData, setFormData] = useState(INITIAL_FORM)
  const [submittedData, setSubmittedData] = useState(null)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setSubmittedData({ ...formData })
  }

  const handleReset = () => {
    setFormData(INITIAL_FORM)
    setSubmittedData(null)
  }

  const buildMailtoHref = (data) => {
    const subject = `New Contact Enquiry – RIGHT WAY COMMERCE: ${data.subject}`
    const body = [
      `Recipient: ${COMPANY.legalName} (${COMPANY.email})`,
      `Registered Office: ${COMPANY.fullAddress}`,
      `Contact Numbers: ${COMPANY.phones.map((p) => p.number).join(', ')}`,
      '',
      `Name: ${data.name}`,
      `Email: ${data.email}`,
      `Phone: ${data.phone || 'Not provided'}`,
      '',
      'Message:',
      data.message,
    ].join('\n')
    return `mailto:${COMPANY.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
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

              <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-3">
                <Link to={ROUTES.QUOTE} className="btn-primary group justify-center">
                  Get a Quote
                  <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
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
                  <div className="py-6">
                    <div className="w-14 h-14 bg-navy flex items-center justify-center mb-6">
                      <CheckCircle2 size={24} className="text-gold" />
                    </div>
                    <p className="section-label">Enquiry Prepared</p>
                    <h3 className="font-display font-bold text-navy text-2xl sm:text-3xl mb-3">
                      Thank you, {submittedData.name}.
                    </h3>
                    <p className="text-steel text-sm sm:text-base leading-relaxed mb-6">
                      Your message details are ready below. Click &ldquo;Send via Email&rdquo; to dispatch this enquiry directly to {COMPANY.email}.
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
                        <div className="flex justify-between gap-4">
                          <span className="text-steel">Phone</span>
                          <span className="font-semibold text-navy text-right">{submittedData.phone}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3">
                      <a
                        href={buildMailtoHref(submittedData)}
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
                        Edit / New Message
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="section-label">Direct Enquiry</p>
                    <h3 className="font-display font-bold text-navy text-2xl mb-6">
                      Send Us a Message
                    </h3>

                    <form className="space-y-5" onSubmit={handleSubmit}>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="name" className="block text-xs font-semibold text-navy uppercase tracking-widest mb-2">
                            Full Name *
                          </label>
                          <input
                            type="text"
                            id="name"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                            minLength={2}
                            maxLength={120}
                            placeholder="Your full name"
                            className="w-full border border-steel/30 bg-white px-4 py-3 text-sm text-navy placeholder-steel/60 focus:outline-none focus:border-navy transition-colors"
                          />
                        </div>
                        <div>
                          <label htmlFor="phone" className="block text-xs font-semibold text-navy uppercase tracking-widest mb-2">
                            Phone Number
                          </label>
                          <input
                            type="tel"
                            id="phone"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            maxLength={30}
                            placeholder="Your phone number"
                            className="w-full border border-steel/30 bg-white px-4 py-3 text-sm text-navy placeholder-steel/60 focus:outline-none focus:border-navy transition-colors"
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="email" className="block text-xs font-semibold text-navy uppercase tracking-widest mb-2">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          id="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          required
                          maxLength={254}
                          placeholder="your@email.com"
                          className="w-full border border-steel/30 bg-white px-4 py-3 text-sm text-navy placeholder-steel/60 focus:outline-none focus:border-navy transition-colors"
                        />
                      </div>

                      <div>
                        <label htmlFor="subject" className="block text-xs font-semibold text-navy uppercase tracking-widest mb-2">
                          Subject *
                        </label>
                        <input
                          type="text"
                          id="subject"
                          name="subject"
                          value={formData.subject}
                          onChange={handleChange}
                          required
                          maxLength={200}
                          placeholder="Enquiry subject"
                          className="w-full border border-steel/30 bg-white px-4 py-3 text-sm text-navy placeholder-steel/60 focus:outline-none focus:border-navy transition-colors"
                        />
                      </div>

                      <div>
                        <label htmlFor="message" className="block text-xs font-semibold text-navy uppercase tracking-widest mb-2">
                          Message *
                        </label>
                        <textarea
                          id="message"
                          name="message"
                          value={formData.message}
                          onChange={handleChange}
                          required
                          minLength={10}
                          maxLength={4000}
                          rows={5}
                          placeholder="Describe your requirement..."
                          className="w-full border border-steel/30 bg-white px-4 py-3 text-sm text-navy placeholder-steel/60 focus:outline-none focus:border-navy transition-colors resize-none"
                        />
                      </div>

                      <button type="submit" className="btn-primary w-full justify-center">
                        Prepare Enquiry
                        <ArrowRight size={14} />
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
