import { useRef, useState } from 'react'
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  Download,
  FileText,
  HardHat,
  Landmark,
  Loader2,
  Mail,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react'
import { motion } from 'framer-motion'
import ScrollReveal, { revealVariants } from '../../components/common/ScrollReveal'
import { loadRazorpayCheckout } from '../../utils/razorpayLoader'
import { EMAIL_INPUT_RE, focusFirstInvalidField } from '../../utils/enquiryClient'
import {
  GURUKUL_CHALLENGES_SECTION,
  GURUKUL_FAQS,
  GURUKUL_HERO,
  GURUKUL_IMAGES,
  GURUKUL_INTRO_SECTION,
  GURUKUL_INTRO_SESSION,
  GURUKUL_LEARNING_SECTION,
} from '../../data/gurukulData'

const LEARNING_ICONS = {
  Building2,
  FileText,
  Landmark,
  HardHat,
  ClipboardList,
  ShieldCheck,
}

const INITIAL_BOOKING = {
  fullName: '',
  mobile: '',
  email: '',
  cityDistrict: '',
  learningInterest: '',
  preferredTiming: '',
}

const BOOKING_FIELDS_ORDER = ['fullName', 'mobile', 'email', 'cityDistrict']

function validateBookingField(field, value) {
  const trimmed = String(value || '').trim()
  switch (field) {
    case 'fullName':
      return trimmed.length < 2 ? 'Please enter your full name.' : ''
    case 'mobile': {
      const digits = trimmed.replace(/\D/g, '')
      return digits.length < 10 || digits.length > 13
        ? 'Please enter a valid 10-digit mobile number.'
        : ''
    }
    case 'email':
      return !EMAIL_INPUT_RE.test(trimmed) ? 'Please enter a valid email address.' : ''
    case 'cityDistrict':
      return trimmed.length < 2 ? 'Please enter your city or district.' : ''
    default:
      return ''
  }
}

function validateBookingForm(values) {
  const errors = {}
  for (const field of BOOKING_FIELDS_ORDER) {
    const err = validateBookingField(field, values[field])
    if (err) errors[field] = err
  }
  return errors
}

function scrollToSection(sectionId) {
  const el = document.getElementById(sectionId)
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

export default function NirmaanGurukul() {
  const [formData, setFormData] = useState(INITIAL_BOOKING)
  const [honeypot, setHoneypot] = useState('')
  const [errors, setErrors] = useState({})
  const [isProcessing, setIsProcessing] = useState(false)
  const [processingLabel, setProcessingLabel] = useState('')
  const [paymentAlert, setPaymentAlert] = useState(null)
  const [verifiedBooking, setVerifiedBooking] = useState(null)
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false)
  const [isRetryingEmail, setIsRetryingEmail] = useState(false)
  const [receiptActionError, setReceiptActionError] = useState('')
  const [openFaqIndex, setOpenFaqIndex] = useState(0)

  const inFlightRef = useRef(false)
  const formLoadedAtRef = useRef(Date.now())
  const fieldRefs = useRef({})

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name] && !validateBookingField(name, value)) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[name]
        return next
      })
    }
    if (paymentAlert) {
      setPaymentAlert(null)
    }
  }

  const handleBlur = (e) => {
    const { name, value } = e.target
    const err = validateBookingField(name, value)
    setErrors((prev) => {
      if (err) return { ...prev, [name]: err }
      if (!prev[name]) return prev
      const next = { ...prev }
      delete next[name]
      return next
    })
  }

  const notifyFailure = async ({ bookingReference, razorpayOrderId, razorpayPaymentId, reason }) => {
    if (!bookingReference || !razorpayOrderId) return
    try {
      await fetch('/api/mark-payment-failed', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingReference,
          razorpayOrderId,
          razorpayPaymentId,
          reason,
        }),
      })
    } catch {
      // Non-blocking audit call; UI handles retry cleanly regardless
    }
  }

  const startPaymentFlow = async (e) => {
    if (e) e.preventDefault()
    if (inFlightRef.current || isProcessing) return

    const validationErrors = validateBookingForm(formData)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      focusFirstInvalidField(BOOKING_FIELDS_ORDER, validationErrors, fieldRefs)
      return
    }

    inFlightRef.current = true
    setIsProcessing(true)
    setErrors({})
    setPaymentAlert(null)
    setProcessingLabel('Creating ₹99 session order...')

    let createdOrder = null

    try {
      const orderResponse = await fetch('/api/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: formData.fullName.trim(),
          mobile: formData.mobile.trim(),
          email: formData.email.trim(),
          cityDistrict: formData.cityDistrict.trim(),
          learningInterest: formData.learningInterest.trim(),
          preferredTiming: formData.preferredTiming.trim(),
          _hp: honeypot,
          formLoadedAt: formLoadedAtRef.current,
        }),
      })

      const orderPayload = await orderResponse.json().catch(() => ({}))
      if (!orderResponse.ok) {
        throw new Error(
          orderPayload.error || 'Could not create payment order. Please try again.'
        )
      }

      createdOrder = orderPayload
      setProcessingLabel('Loading secure Razorpay Checkout...')
      await loadRazorpayCheckout()

      const publicKey = import.meta.env.VITE_RAZORPAY_KEY_ID || createdOrder.keyId
      if (!publicKey) {
        throw new Error('Razorpay public Key ID is not configured.')
      }

      setProcessingLabel('Awaiting payment completion...')

      const checkoutOptions = {
        key: publicKey,
        amount: createdOrder.amount,
        currency: createdOrder.currency,
        name: 'NIRMAAN GURUKUL',
        description: 'Introductory Learning Session (Single Session)',
        order_id: createdOrder.orderId,
        prefill: {
          name: formData.fullName.trim(),
          email: formData.email.trim(),
          contact: formData.mobile.trim(),
        },
        notes: {
          initiative: 'NIRMAAN GURUKUL',
          bookingReference: createdOrder.bookingReference,
          cityDistrict: formData.cityDistrict.trim(),
        },
        theme: {
          color: '#0C1D33',
        },
        modal: {
          ondismiss: () => {
            inFlightRef.current = false
            setIsProcessing(false)
            setProcessingLabel('')
            setPaymentAlert({
              type: 'cancelled',
              title: 'Payment Window Closed',
              message:
                'You closed the payment checkout before completing payment. Your booking details have been preserved below so you can retry whenever ready.',
            })
          },
        },
        handler: async (razorpayResponse) => {
          setProcessingLabel('Verifying payment signature...')
          try {
            const verifyResponse = await fetch('/api/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                bookingReference: createdOrder.bookingReference,
                razorpay_order_id: razorpayResponse.razorpay_order_id,
                razorpay_payment_id: razorpayResponse.razorpay_payment_id,
                razorpay_signature: razorpayResponse.razorpay_signature,
                fullName: formData.fullName.trim(),
                mobile: formData.mobile.trim(),
                email: formData.email.trim(),
                cityDistrict: formData.cityDistrict.trim(),
                learningInterest: formData.learningInterest.trim(),
                preferredTiming: formData.preferredTiming.trim(),
              }),
            })

            const verifyPayload = await verifyResponse.json().catch(() => ({}))
            if (!verifyResponse.ok || !verifyPayload.verified || verifyPayload.paymentStatus !== 'Paid') {
              throw new Error(
                verifyPayload.error || 'Payment verification failed on the server.'
              )
            }

            setVerifiedBooking({
              ...verifyPayload,
              fullName: formData.fullName.trim(),
              cityDistrict: formData.cityDistrict.trim(),
              preferredTiming: formData.preferredTiming.trim(),
            })
            setPaymentAlert(null)
          } catch (verifyErr) {
            setPaymentAlert({
              type: 'error',
              title: 'Verification Could Not Be Completed',
              message:
                verifyErr?.message ||
                'Payment verification failed. Your booking was not marked as Paid. Please retry or verify your payment reference.',
            })
          } finally {
            inFlightRef.current = false
            setIsProcessing(false)
            setProcessingLabel('')
          }
        },
      }

      const rzp = new window.Razorpay(checkoutOptions)

      rzp.on('payment.failed', async (failureEvent) => {
        const failureReason =
          failureEvent?.error?.description ||
          failureEvent?.error?.reason ||
          'Payment attempt was unsuccessful.'

        await notifyFailure({
          bookingReference: createdOrder.bookingReference,
          razorpayOrderId: createdOrder.orderId,
          razorpayPaymentId: failureEvent?.error?.metadata?.payment_id || null,
          reason: failureReason,
        })

        inFlightRef.current = false
        setIsProcessing(false)
        setProcessingLabel('')
        setPaymentAlert({
          type: 'error',
          title: 'Payment Failed',
          message: `${failureReason} Your booking details remain filled below — click Retry Payment to try again.`,
        })
      })

      rzp.open()
    } catch (err) {
      inFlightRef.current = false
      setIsProcessing(false)
      setProcessingLabel('')
      setPaymentAlert({
        type: 'error',
        title: 'Unable to Start Payment Checkout',
        message:
          err?.message ||
          'Unable to reach the payment server. Please ensure the payment backend and Razorpay credentials are active.',
      })
    }
  }

  const handleBookAnother = () => {
    setFormData(INITIAL_BOOKING)
    setHoneypot('')
    setErrors({})
    setPaymentAlert(null)
    setVerifiedBooking(null)
    setReceiptActionError('')
    formLoadedAtRef.current = Date.now()
  }

  const handleDownloadReceiptPdf = async () => {
    if (!verifiedBooking || isDownloadingPdf) return
    setIsDownloadingPdf(true)
    setReceiptActionError('')
    try {
      const response = await fetch('/api/receipt-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingReference: verifiedBooking.bookingReference,
          razorpayOrderId: verifiedBooking.orderId,
          razorpayPaymentId: verifiedBooking.paymentId,
        }),
      })
      if (!response.ok) {
        const errPayload = await response.json().catch(() => ({}))
        throw new Error(errPayload.error || 'Unable to download PDF receipt.')
      }
      const blob = await response.blob()
      const objectUrl = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = objectUrl
      anchor.download =
        verifiedBooking.receiptPdfFilename ||
        `NIRMAAN-GURUKUL-Receipt-${verifiedBooking.receiptNumber || verifiedBooking.bookingReference}.pdf`
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
    } catch (err) {
      setReceiptActionError(err?.message || 'Could not download payment receipt PDF.')
    } finally {
      setIsDownloadingPdf(false)
    }
  }

  const handleRetryReceiptEmail = async () => {
    if (!verifiedBooking || isRetryingEmail) return
    setIsRetryingEmail(true)
    setReceiptActionError('')
    try {
      const response = await fetch('/api/retry-receipt-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingReference: verifiedBooking.bookingReference,
          razorpayOrderId: verifiedBooking.orderId,
          razorpayPaymentId: verifiedBooking.paymentId,
        }),
      })
      const payload = await response.json().catch(() => ({}))
      if (payload?.emailNotification) {
        setVerifiedBooking((prev) =>
          prev
            ? {
              ...prev,
              receiptEmailStatus: payload.receiptEmailStatus || prev.receiptEmailStatus,
              emailNotification: payload.emailNotification,
            }
            : prev
        )
      }
      if (!response.ok || !payload?.emailNotification?.delivered) {
        throw new Error(
          payload?.emailNotification?.error ||
          payload?.error ||
          'Receipt email retry did not succeed.'
        )
      }
    } catch (err) {
      setReceiptActionError(err?.message || 'Unable to resend receipt email right now.')
    } finally {
      setIsRetryingEmail(false)
    }
  }

  return (
    <>
      {/* ─── SECTION 1 — HERO ────────────────────────────────────────────────── */}
      <section
        id="nirmaan-home"
        className="relative overflow-hidden bg-[#0C1D33] text-white py-20 sm:py-24 lg:py-32 scroll-mt-20"
      >
        <div className="absolute inset-0">
          <img
            src={GURUKUL_IMAGES.hero.src}
            alt={GURUKUL_IMAGES.hero.alt}
            className="w-full h-full object-cover object-center opacity-35"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#071322] via-[#0C1D33]/90 to-[#0C1D33]/75" />
        </div>

        {/* Subtle architectural blueprint framing */}
        <div
          className="hidden lg:block absolute top-12 right-12 w-40 h-40 border-t-2 border-r-2 border-[#C49B50]/35 pointer-events-none"
          aria-hidden="true"
        />

        <div className="container-site relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl"
          >
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 border border-[#C49B50]/50 bg-[#C49B50]/10 mb-5 rounded-sm">
              <BookOpen size={13} className="text-[#C49B50]" />
              <span className="text-[#C49B50] text-[11px] font-semibold uppercase tracking-[0.22em]">
                {GURUKUL_HERO.eyebrow}
              </span>
            </div>

            <p className="text-white/80 text-xs sm:text-sm uppercase tracking-[0.18em] font-medium mb-4">
              {GURUKUL_HERO.tagline}
            </p>

            <h1
              className="ng-serif font-bold text-white leading-[1.12] mb-5"
              style={{ fontSize: 'clamp(2.2rem, 4.4vw, 3.6rem)' }}
            >
              <span className="block">Building Roads, Bridges</span>
              <span className="block text-[#C49B50]">&amp; Civil Infrastructure.</span>
            </h1>

            <div className="w-14 h-[3px] bg-[#C49B50] mb-5" />

            <p className="ng-serif font-semibold text-white/95 text-lg sm:text-xl mb-3 max-w-2xl">
              {GURUKUL_HERO.headline}
            </p>

            <p className="text-white/75 text-base lg:text-lg leading-relaxed max-w-2xl mb-10">
              {GURUKUL_HERO.description}
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <button
                type="button"
                onClick={() => scrollToSection('nirmaan-book')}
                className="ng-btn-primary group"
              >
                {GURUKUL_HERO.primaryCta}
                <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('nirmaan-learning')}
                className="ng-btn-secondary"
              >
                {GURUKUL_HERO.secondaryCta}
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── SECTION 2 — INTRODUCTION ────────────────────────────────────────── */}
      <section
        id="nirmaan-about"
        className="py-16 lg:py-24 bg-[#FAF8F3] border-b border-[#DCD5C7] scroll-mt-20 overflow-hidden"
      >
        <div className="container-site">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <ScrollReveal variant={revealVariants.slideLeft} className="lg:col-span-7">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C49B50] mb-3">
                {GURUKUL_INTRO_SECTION.eyebrow}
              </p>
              <h2 className="ng-serif text-3xl sm:text-4xl font-bold text-[#0C1D33] mb-5 leading-tight">
                {GURUKUL_INTRO_SECTION.heading}
              </h2>
              <div className="w-12 h-[3px] bg-[#C49B50] mb-7" />

              <ul className="space-y-3.5 mb-7">
                {GURUKUL_INTRO_SECTION.questions.map((question) => (
                  <li
                    key={question}
                    className="flex items-start gap-3 text-sm sm:text-base text-[#172331] font-medium leading-relaxed"
                  >
                    <CheckCircle2 size={17} className="text-[#C49B50] shrink-0 mt-1" />
                    <span>{question}</span>
                  </li>
                ))}
              </ul>

              <div className="space-y-4">
                {GURUKUL_INTRO_SECTION.paragraphs.map((text) => (
                  <p key={text} className="text-[#5A6776] text-base leading-relaxed">
                    {text}
                  </p>
                ))}
              </div>
            </ScrollReveal>

            <ScrollReveal variant={revealVariants.slideRight} delay={0.1} className="lg:col-span-5">
              <div className="ng-card overflow-hidden">
                <div className="aspect-[4/3] bg-[#0C1D33] relative">
                  <img
                    src={GURUKUL_IMAGES.homeFeature.src}
                    alt={GURUKUL_IMAGES.homeFeature.alt}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div className="p-6 border-t-2 border-[#C49B50] bg-white">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C49B50] mb-1">
                    NIRMAAN GURUKUL
                  </p>
                  <p className="text-sm font-semibold text-[#0C1D33]">
                    {GURUKUL_HERO.tagline}
                  </p>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ─── SECTION 3 — CHALLENGES IN GOVERNMENT CONTRACTING ────────────────── */}
      <section
        id="nirmaan-challenges"
        className="py-16 lg:py-24 bg-[#F0ECE2] border-b border-[#DCD5C7] scroll-mt-20 overflow-hidden"
      >
        <div className="container-site">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <ScrollReveal variant={revealVariants.slideLeft} className="lg:col-span-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C49B50] mb-3">
                {GURUKUL_CHALLENGES_SECTION.eyebrow}
              </p>
              <h2 className="ng-serif text-3xl sm:text-4xl font-bold text-[#0C1D33] mb-5 leading-tight">
                {GURUKUL_CHALLENGES_SECTION.heading}
              </h2>
              <div className="w-12 h-[3px] bg-[#C49B50] mb-6" />
              <p className="text-[#5A6776] text-base leading-relaxed mb-8">
                {GURUKUL_CHALLENGES_SECTION.description}
              </p>

              <div className="ng-card overflow-hidden">
                <div className="aspect-[4/3] bg-[#0C1D33]">
                  <img
                    src={GURUKUL_IMAGES.challenges.src}
                    alt={GURUKUL_IMAGES.challenges.alt}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div className="px-5 py-3.5 bg-[#0C1D33] border-t-2 border-[#C49B50]">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C49B50]">
                    Field Operations &amp; Contracting Reality
                  </p>
                </div>
              </div>
            </ScrollReveal>

            <div className="lg:col-span-7 grid grid-cols-1 gap-4">
              {GURUKUL_CHALLENGES_SECTION.items.map((item, idx) => (
                <ScrollReveal key={item.number} delay={idx * 0.05}>
                  <div className="ng-card p-6 flex items-start gap-5">
                    <span className="ng-serif font-bold text-xl text-[#C49B50] shrink-0 w-8">
                      {item.number}
                    </span>
                    <div>
                      <h3 className="font-bold text-[#0C1D33] text-base sm:text-lg mb-1.5">
                        {item.title}
                      </h3>
                      <p className="text-[#5A6776] text-sm leading-relaxed">{item.description}</p>
                    </div>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 4 — WHAT YOU WILL LEARN ─────────────────────────────────── */}
      <section
        id="nirmaan-learning"
        className="py-16 lg:py-24 bg-[#FAF8F3] scroll-mt-20 overflow-hidden"
      >
        <div className="container-site">
          <ScrollReveal className="max-w-2xl mb-14">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C49B50] mb-3">
              {GURUKUL_LEARNING_SECTION.eyebrow}
            </p>
            <h2 className="ng-serif text-3xl sm:text-4xl font-bold text-[#0C1D33] mb-4">
              {GURUKUL_LEARNING_SECTION.heading}
            </h2>
            <div className="w-12 h-[3px] bg-[#C49B50] mb-5" />
            <p className="text-[#5A6776] text-base leading-relaxed">
              {GURUKUL_LEARNING_SECTION.description}
            </p>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {GURUKUL_LEARNING_SECTION.cards.map((card, idx) => {
              const Icon = LEARNING_ICONS[card.icon] || Building2
              return (
                <ScrollReveal key={card.number} delay={(idx % 3) * 0.08}>
                  <div className="ng-card border-t-[3px] border-t-[#C49B50] p-7 lg:p-8 h-full flex flex-col justify-between group">
                    <div>
                      <div className="flex items-center justify-between mb-6">
                        <div className="w-11 h-11 bg-[#0C1D33] rounded-sm flex items-center justify-center group-hover:bg-[#C49B50] transition-colors duration-200">
                          <Icon
                            size={18}
                            className="text-[#C49B50] group-hover:text-[#071322] transition-colors duration-200"
                          />
                        </div>
                        <span className="ng-serif font-bold text-xs tracking-widest text-[#C49B50]">
                          {card.number}
                        </span>
                      </div>
                      <h3 className="ng-serif font-bold text-[#0C1D33] text-lg mb-3 leading-snug">
                        {card.title}
                      </h3>
                      <p className="text-[#5A6776] text-sm leading-relaxed">{card.description}</p>
                    </div>
                  </div>
                </ScrollReveal>
              )
            })}
          </div>
        </div>
      </section>

      {/* ─── SECTION 5 — INTRODUCTORY ₹99 SESSION ────────────────────────────── */}
      <section
        id="nirmaan-session"
        className="py-16 lg:py-24 bg-[#0C1D33] text-white relative overflow-hidden"
      >
        <div
          className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.45) 1px, transparent 0)',
            backgroundSize: '26px 26px',
          }}
        />

        <div className="container-site relative z-10">
          <ScrollReveal>
            <div className="border border-[#C49B50]/45 bg-[#071322]/75 p-8 sm:p-10 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center rounded-sm">
              <div className="lg:col-span-7">
                <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#C49B50] mb-3">
                  {GURUKUL_INTRO_SESSION.eyebrow}
                </p>
                <h2
                  className="ng-serif font-bold text-white leading-tight mb-4"
                  style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.75rem)' }}
                >
                  {GURUKUL_INTRO_SESSION.heading}
                </h2>
                <div className="w-12 h-[3px] bg-[#C49B50] mb-5" />
                <p className="text-white/75 text-base lg:text-lg leading-relaxed max-w-2xl">
                  {GURUKUL_INTRO_SESSION.description}
                </p>
              </div>

              <div className="lg:col-span-5 lg:border-l lg:border-white/15 lg:pl-10">
                <div className="mb-4">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/60 block mb-1">
                    Session Fee
                  </span>
                  <div className="ng-serif font-bold text-[#C49B50] text-3xl sm:text-4xl">
                    {GURUKUL_INTRO_SESSION.price}
                  </div>
                </div>

                {/* Secondary readable disclosure directly near price */}
                <div className="border-l-2 border-[#C49B50] pl-3.5 py-1 mb-6 space-y-1.5">
                  <p className="text-xs sm:text-sm text-white/90 italic leading-relaxed">
                    {GURUKUL_INTRO_SESSION.disclosure}
                  </p>
                  <p className="text-xs text-white/65 leading-relaxed">
                    {GURUKUL_INTRO_SESSION.clarification}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => scrollToSection('nirmaan-book')}
                  className="ng-btn-primary w-full sm:w-auto group"
                >
                  {GURUKUL_INTRO_SESSION.ctaLabel}
                  <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ─── SECTION 6 — BOOK YOUR ₹99 SESSION (RAZORPAY CHECKOUT) ───────────── */}
      <section
        id="nirmaan-book"
        className="py-16 lg:py-24 bg-[#FAF8F3] border-b border-[#DCD5C7] scroll-mt-20 overflow-hidden"
      >
        <div className="container-site">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <ScrollReveal variant={revealVariants.slideLeft} className="lg:col-span-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C49B50] mb-3">
                Session Booking
              </p>
              <h2 className="ng-serif text-3xl sm:text-4xl font-bold text-[#0C1D33] mb-5">
                Book Your Session
              </h2>
              <div className="w-12 h-[3px] bg-[#C49B50] mb-6" />
              <p className="text-[#5A6776] text-base leading-relaxed mb-6">
                Enter your details below to book the NIRMAAN GURUKUL introductory learning session for ₹99 via secure Razorpay Standard Checkout. Session timing confirmation will be shared separately after payment verification.
              </p>

              <div className="bg-[#F0ECE2] border-l-[3px] border-[#C49B50] p-5 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#0C1D33]">
                  {GURUKUL_INTRO_SESSION.price}
                </p>
                <p className="text-xs text-[#5A6776] leading-relaxed">
                  {GURUKUL_INTRO_SESSION.clarification}{' '}
                  <span className="italic">{GURUKUL_INTRO_SESSION.disclosure}</span>
                </p>
              </div>
            </ScrollReveal>

            <ScrollReveal variant={revealVariants.slideRight} delay={0.1} className="lg:col-span-7">
              {verifiedBooking ? (
                <div className="ng-card border-t-[3px] border-t-[#C49B50] p-8 sm:p-10">
                  <div className="w-12 h-12 bg-[#0C1D33] flex items-center justify-center rounded-sm mb-5">
                    <CheckCircle2 size={24} className="text-[#C49B50]" />
                  </div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C49B50] mb-2">
                    Payment Verified
                  </p>
                  <h3 className="ng-serif font-bold text-[#0C1D33] text-2xl sm:text-3xl mb-3">
                    Introductory Session Payment Confirmed
                  </h3>
                  <p className="text-[#5A6776] text-sm leading-relaxed mb-6">
                    Your ₹99 introductory learning session payment has been cryptographically verified. Session scheduling details will be shared separately by the NIRMAAN GURUKUL coordination team.
                  </p>

                  <dl className="border-t border-b border-[#DCD5C7] py-4 my-5 space-y-3 text-xs sm:text-sm">
                    {verifiedBooking.receiptNumber && (
                      <div className="flex justify-between gap-4">
                        <dt className="text-[#5A6776]">Receipt Number</dt>
                        <dd className="font-mono font-bold text-[#0C1D33] text-right">
                          {verifiedBooking.receiptNumber}
                        </dd>
                      </div>
                    )}
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#5A6776]">Booking Reference</dt>
                      <dd className="font-bold text-[#0C1D33] text-right">
                        {verifiedBooking.bookingReference}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#5A6776]">Payment ID</dt>
                      <dd className="font-mono font-semibold text-[#0C1D33] text-right">
                        {verifiedBooking.paymentId}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#5A6776]">Amount Paid</dt>
                      <dd className="font-bold text-[#0C1D33] text-right">
                        ₹{verifiedBooking.amountInr || 99}.00 ({verifiedBooking.currency})
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#5A6776]">Payment Status</dt>
                      <dd className="font-bold text-emerald-700 text-right">
                        {verifiedBooking.paymentStatus}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#5A6776]">Receipt Email Status</dt>
                      <dd
                        className={`font-bold text-right ${verifiedBooking.emailNotification?.delivered
                          ? 'text-emerald-700'
                          : 'text-[#C49B50]'
                          }`}
                      >
                        {verifiedBooking.receiptEmailStatus ||
                          (verifiedBooking.emailNotification?.delivered ? 'Sent' : 'Failed')}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#5A6776]">Participant</dt>
                      <dd className="font-semibold text-[#0C1D33] text-right">
                        {verifiedBooking.fullName} ({verifiedBooking.cityDistrict})
                      </dd>
                    </div>
                  </dl>

                  {verifiedBooking.emailNotification && (
                    <div
                      role="status"
                      className={`p-3.5 mb-5 border-l-4 text-xs leading-relaxed ${verifiedBooking.emailNotification.delivered
                        ? 'bg-emerald-50 border-emerald-700 text-emerald-900'
                        : 'bg-[#F0ECE2] border-[#C49B50] text-[#0C1D33]'
                        }`}
                    >
                      {verifiedBooking.emailNotification.delivered
                        ? `Your Payment Receipt PDF has been emailed to ${verifiedBooking.emailNotification.recipient || 'your registered email address'}.`
                        : `Payment verified, however the receipt email could not be delivered (${verifiedBooking.emailNotification.error || 'service unavailable'}). You can download the PDF below or retry email delivery.`}
                    </div>
                  )}

                  {receiptActionError && (
                    <div role="alert" className="p-3 mb-4 bg-red-50 border-l-4 border-red-700 text-red-900 text-xs">
                      {receiptActionError}
                    </div>
                  )}

                  <p className="text-xs text-[#5A6776] italic mb-6">
                    {GURUKUL_INTRO_SESSION.disclosure}
                  </p>

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      disabled={isDownloadingPdf}
                      onClick={handleDownloadReceiptPdf}
                      className="ng-btn-primary disabled:opacity-70"
                    >
                      {isDownloadingPdf ? (
                        <>
                          <Loader2 size={14} className="animate-spin" />
                          <span>Preparing PDF...</span>
                        </>
                      ) : (
                        <>
                          <Download size={14} />
                          <span>Download Payment Receipt (PDF)</span>
                        </>
                      )}
                    </button>

                    {!verifiedBooking.emailNotification?.delivered && (
                      <button
                        type="button"
                        disabled={isRetryingEmail}
                        onClick={handleRetryReceiptEmail}
                        className="ng-btn-outline-dark disabled:opacity-70"
                      >
                        {isRetryingEmail ? (
                          <>
                            <Loader2 size={14} className="animate-spin" />
                            <span>Resending...</span>
                          </>
                        ) : (
                          <>
                            <Mail size={14} />
                            <span>Retry Receipt Email</span>
                          </>
                        )}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleBookAnother}
                      className="ng-btn-outline-dark"
                    >
                      Book Another Session
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={startPaymentFlow}
                  noValidate
                  className="ng-card border-t-[3px] border-t-[#C49B50] p-7 sm:p-10 space-y-6"
                >
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C49B50] mb-1.5">
                      Razorpay Standard Checkout
                    </p>
                    <h3 className="ng-serif font-bold text-[#0C1D33] text-xl sm:text-2xl">
                      Book Your ₹99 Introductory Session
                    </h3>
                  </div>

                  {paymentAlert && (
                    <div
                      role="alert"
                      className={`p-4 border-l-4 text-xs sm:text-sm space-y-2 ${paymentAlert.type === 'cancelled'
                        ? 'bg-[#F0ECE2] border-[#C49B50] text-[#0C1D33]'
                        : 'bg-red-50 border-red-700 text-red-900'
                        }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <AlertCircle size={16} className="shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold">{paymentAlert.title}</p>
                          <p className="mt-1 leading-relaxed">{paymentAlert.message}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={isProcessing}
                        onClick={() => startPaymentFlow()}
                        className="inline-flex items-center gap-1.5 font-semibold underline underline-offset-2 text-xs"
                      >
                        <RotateCcw size={12} />
                        Retry ₹99 Payment
                      </button>
                    </div>
                  )}

                  <div className="sr-only" aria-hidden="true">
                    <label htmlFor="ng-hp-code">Leave this field empty</label>
                    <input
                      type="text"
                      id="ng-hp-code"
                      name="rw_hp_code"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                      tabIndex={-1}
                      autoComplete="new-password"
                      data-lpignore="true"
                      data-1p-ignore="true"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="ng-name" className="block text-xs font-semibold text-[#0C1D33] uppercase tracking-wider mb-2">
                        Full Name *
                      </label>
                      <input
                        ref={(el) => { fieldRefs.current.fullName = el }}
                        type="text"
                        id="ng-name"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        disabled={isProcessing}
                        autoComplete="name"
                        required
                        maxLength={120}
                        aria-invalid={Boolean(errors.fullName)}
                        aria-describedby={errors.fullName ? 'ng-name-error' : undefined}
                        placeholder="Enter your full name"
                        className="ng-input disabled:opacity-60"
                      />
                      {errors.fullName && (
                        <p id="ng-name-error" className="text-xs text-red-700 mt-1.5">{errors.fullName}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="ng-mobile" className="block text-xs font-semibold text-[#0C1D33] uppercase tracking-wider mb-2">
                        Mobile Number *
                      </label>
                      <input
                        ref={(el) => { fieldRefs.current.mobile = el }}
                        type="tel"
                        id="ng-mobile"
                        name="mobile"
                        value={formData.mobile}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        disabled={isProcessing}
                        autoComplete="tel"
                        inputMode="tel"
                        required
                        maxLength={20}
                        aria-invalid={Boolean(errors.mobile)}
                        aria-describedby={errors.mobile ? 'ng-mobile-error' : undefined}
                        placeholder="Your 10-digit mobile number"
                        className="ng-input disabled:opacity-60"
                      />
                      {errors.mobile && (
                        <p id="ng-mobile-error" className="text-xs text-red-700 mt-1.5">{errors.mobile}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="ng-email" className="block text-xs font-semibold text-[#0C1D33] uppercase tracking-wider mb-2">
                        Email Address *
                      </label>
                      <input
                        ref={(el) => { fieldRefs.current.email = el }}
                        type="email"
                        id="ng-email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        disabled={isProcessing}
                        autoComplete="email"
                        autoCapitalize="none"
                        spellCheck={false}
                        required
                        maxLength={160}
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? 'ng-email-error' : undefined}
                        placeholder="your@email.com"
                        className="ng-input disabled:opacity-60"
                      />
                      {errors.email && (
                        <p id="ng-email-error" className="text-xs text-red-700 mt-1.5">{errors.email}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="ng-city" className="block text-xs font-semibold text-[#0C1D33] uppercase tracking-wider mb-2">
                        City / District *
                      </label>
                      <input
                        ref={(el) => { fieldRefs.current.cityDistrict = el }}
                        type="text"
                        id="ng-city"
                        name="cityDistrict"
                        value={formData.cityDistrict}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        disabled={isProcessing}
                        required
                        maxLength={120}
                        aria-invalid={Boolean(errors.cityDistrict)}
                        aria-describedby={errors.cityDistrict ? 'ng-city-error' : undefined}
                        placeholder="e.g., Ranchi, Hazaribagh"
                        className="ng-input disabled:opacity-60"
                      />
                      {errors.cityDistrict && (
                        <p id="ng-city-error" className="text-xs text-red-700 mt-1.5">{errors.cityDistrict}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="ng-learn" className="block text-xs font-semibold text-[#0C1D33] uppercase tracking-wider mb-2">
                      What would you like to learn? <span className="text-[#5A6776] font-normal lowercase">(Optional)</span>
                    </label>
                    <textarea
                      id="ng-learn"
                      name="learningInterest"
                      value={formData.learningInterest}
                      onChange={handleChange}
                      disabled={isProcessing}
                      maxLength={2000}
                      rows={4}
                      placeholder="Share your interest areas such as tender procedures, road or bridge contracting, or practical challenges..."
                      className="ng-input resize-none disabled:opacity-60"
                    />
                  </div>

                  <div>
                    <label htmlFor="ng-timing" className="block text-xs font-semibold text-[#0C1D33] uppercase tracking-wider mb-2">
                      Preferred Session Timing <span className="text-[#5A6776] font-normal lowercase">(Optional)</span>
                    </label>
                    <input
                      type="text"
                      id="ng-timing"
                      name="preferredTiming"
                      value={formData.preferredTiming}
                      onChange={handleChange}
                      disabled={isProcessing}
                      maxLength={120}
                      placeholder="e.g., Morning, Afternoon, Evening, or Weekends"
                      className="ng-input disabled:opacity-60"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isProcessing}
                    className="ng-btn-primary w-full disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 size={15} className="animate-spin" />
                        <span>{processingLabel || 'Processing...'}</span>
                      </>
                    ) : (
                      <>
                        <span>Book My ₹99 Session</span>
                        <ArrowRight size={14} />
                      </>
                    )}
                  </button>

                  <p className="text-xs text-[#5A6776] text-center leading-relaxed">
                    Fixed introductory session amount: <span className="font-semibold text-[#0C1D33]">₹99 (INR)</span>.{' '}
                    <span className="italic">{GURUKUL_INTRO_SESSION.disclosure}</span>
                  </p>
                </form>
              )}
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ─── SECTION 7 — FREQUENTLY ASKED QUESTIONS ──────────────────────────── */}
      <section
        id="nirmaan-faq"
        className="py-16 lg:py-24 bg-[#F0ECE2] scroll-mt-20 overflow-hidden"
      >
        <div className="container-site">
          <div className="max-w-3xl mx-auto">
            <ScrollReveal className="mb-12">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C49B50] mb-3">
                Common Questions
              </p>
              <h2 className="ng-serif text-3xl sm:text-4xl font-bold text-[#0C1D33] mb-4">
                Frequently Asked Questions
              </h2>
              <div className="w-12 h-[3px] bg-[#C49B50]" />
            </ScrollReveal>

            <div className="space-y-4">
              {GURUKUL_FAQS.map((item, idx) => {
                const isOpen = openFaqIndex === idx
                return (
                  <div key={item.question} className="ng-card overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left"
                    >
                      <span className="font-bold text-[#0C1D33] text-sm sm:text-base">
                        {item.question}
                      </span>
                      <ChevronDown
                        size={18}
                        className={`text-[#C49B50] shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''
                          }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-5 pt-1 border-t border-[#DCD5C7]/60">
                        <p className="text-[#5A6776] text-sm leading-relaxed">
                          {item.answer}
                        </p>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
