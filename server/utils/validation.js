import { SESSION_AMOUNT_PAISE, SESSION_CURRENCY } from '../config/env.js'
import {
  EXPERIENCE_LEVELS,
  findCareerCategoryAndRole,
} from '../../shared/careersCatalog.js'
import { validateResumeFile } from './resumeValidation.js'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const SAFE_ID_RE = /^[A-Za-z0-9_-]{4,80}$/
const SIGNATURE_HEX_RE = /^[a-f0-9]{64}$/i
const URL_COUNT_RE = /https?:\/\/\S+/gi

export const ALLOWED_PROJECT_TYPES = [
  'Civil Construction',
  'Road Construction',
  'Bridge Construction',
  'PCC Work',
  'Construction Management',
  'Architectural Planning',
]

export const ENQUIRY_FORM_TYPES = {
  CONTACT: 'contact',
  QUOTE: 'quote',
  NIRMAAN_GURUKUL: 'nirmaan-gurukul',
}

/**
 * Strips control characters and trims strings cleanly to bounded length.
 */
export function sanitizeString(value, maxLength = 200) {
  if (typeof value !== 'string') return ''
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F<>]/g, '').trim().slice(0, maxLength)
}

/**
 * Strips newlines and control characters for single-line fields and email headers.
 */
export function sanitizeSingleLine(value, maxLength = 200) {
  if (typeof value !== 'string') return ''
  return sanitizeString(value, maxLength).replace(/[\r\n]+/g, ' ').trim()
}

function countUrls(value) {
  const matches = String(value || '').match(URL_COUNT_RE)
  return matches ? matches.length : 0
}

/**
 * Checks honeypot field, minimum human interaction time, and excessive link spam.
 */
export function validateSpamGuards(body, textFieldsToCheck = []) {
  const honeypot = sanitizeSingleLine(
    body?.website ?? body?.companyWebsite ?? body?._hp ?? '',
    200
  )
  if (honeypot.length > 0) {
    return { valid: false, error: 'Automated spam submission rejected.' }
  }

  if (body?.formLoadedAt !== undefined && body?.formLoadedAt !== null && body?.formLoadedAt !== '') {
    const loadedAt = Number(body.formLoadedAt)
    if (!Number.isFinite(loadedAt) || loadedAt <= 0 || Date.now() - loadedAt < 1200) {
      return { valid: false, error: 'Please wait a moment before submitting the form.' }
    }
  }

  for (const text of textFieldsToCheck) {
    if (countUrls(text) > 3) {
      return { valid: false, error: 'Too many links detected in enquiry message.' }
    }
  }

  return { valid: true }
}

/**
 * Validates NIRMAAN GURUKUL booking request payload and enforces server-side price locking.
 */
export function validateBookingPayload(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { valid: false, error: 'Invalid booking payload.' }
  }

  // Reject any attempt to supply a tampered amount or currency from the client
  if (body.amount !== undefined && Number(body.amount) !== SESSION_AMOUNT_PAISE) {
    return { valid: false, error: 'Payment amount cannot be modified from the client.' }
  }
  if (
    body.currency !== undefined &&
    String(body.currency).toUpperCase() !== SESSION_CURRENCY
  ) {
    return { valid: false, error: 'Unsupported payment currency.' }
  }

  const fullName = sanitizeSingleLine(body.fullName, 120)
  const rawMobile = sanitizeSingleLine(body.mobile, 20)
  const mobileDigits = rawMobile.replace(/\D/g, '')
  const email = sanitizeSingleLine(body.email, 254).toLowerCase()
  const cityDistrict = sanitizeSingleLine(body.cityDistrict, 120)
  const learningInterest = sanitizeString(
    body.learningInterest ?? body.learningGoal ?? '',
    2000
  )
  const preferredTiming = sanitizeSingleLine(body.preferredTiming ?? '', 120)

  const spamCheck = validateSpamGuards(body, [learningInterest])
  if (!spamCheck.valid) {
    return spamCheck
  }

  if (fullName.length < 2) {
    return { valid: false, error: 'Please provide a valid full name.' }
  }
  if (mobileDigits.length < 10 || mobileDigits.length > 13) {
    return { valid: false, error: 'Please provide a valid 10-digit mobile number.' }
  }
  if (!EMAIL_RE.test(email)) {
    return { valid: false, error: 'Please provide a valid email address.' }
  }
  if (cityDistrict.length < 2) {
    return { valid: false, error: 'Please provide your city or district.' }
  }

  return {
    valid: true,
    data: {
      fullName,
      mobile: rawMobile,
      email,
      cityDistrict,
      learningInterest,
      preferredTiming,
    },
  }
}

/**
 * Validates payment signature verification inputs strictly.
 */
export function validateVerificationPayload(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { valid: false, error: 'Invalid payment verification payload.' }
  }

  const bookingReference = sanitizeString(body.bookingReference, 64)
  const razorpayOrderId = sanitizeString(body.razorpay_order_id, 80)
  const razorpayPaymentId = sanitizeString(body.razorpay_payment_id, 80)
  const razorpaySignature = sanitizeString(body.razorpay_signature, 128)

  if (!bookingReference || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
    return { valid: false, error: 'Missing required payment verification fields.' }
  }

  if (
    !SAFE_ID_RE.test(bookingReference) ||
    !SAFE_ID_RE.test(razorpayOrderId) ||
    !SAFE_ID_RE.test(razorpayPaymentId)
  ) {
    return { valid: false, error: 'Malformed booking or Razorpay identifier.' }
  }

  if (!SIGNATURE_HEX_RE.test(razorpaySignature)) {
    return { valid: false, error: 'Invalid payment signature format.' }
  }

  // Reject client attempts to pass tampered amount/currency alongside verification
  if (body.amount !== undefined && Number(body.amount) !== SESSION_AMOUNT_PAISE) {
    return { valid: false, error: 'Payment amount mismatch.' }
  }
  if (
    body.currency !== undefined &&
    String(body.currency).toUpperCase() !== SESSION_CURRENCY
  ) {
    return { valid: false, error: 'Payment currency mismatch.' }
  }

  return {
    valid: true,
    data: {
      bookingReference,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    },
  }
}

export function maskEmail(email) {
  const parts = String(email || '').split('@')
  if (parts.length !== 2) return '***'
  const [local, domain] = parts
  const visible = local.slice(0, 2)
  return `${visible}***@${domain}`
}

export function maskMobile(mobile) {
  const digits = String(mobile || '').replace(/\D/g, '')
  if (digits.length < 4) return '******'
  return `******${digits.slice(-4)}`
}

/**
 * Validates and sanitizes Contact Us, Get a Quote, and NIRMAAN GURUKUL enquiry payloads.
 */
export function validateEnquiryPayload(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { valid: false, error: 'Invalid enquiry payload.' }
  }

  const formType = sanitizeSingleLine(body.formType, 40).toLowerCase()

  if (formType === ENQUIRY_FORM_TYPES.CONTACT) {
    const name = sanitizeSingleLine(body.name, 120)
    const phone = sanitizeSingleLine(body.phone ?? '', 30)
    const phoneDigits = phone.replace(/\D/g, '')
    const email = sanitizeSingleLine(body.email, 254).toLowerCase()
    const subject = sanitizeSingleLine(body.subject, 200)
    const message = sanitizeString(body.message, 4000)

    const spamCheck = validateSpamGuards(body, [subject, message])
    if (!spamCheck.valid) return spamCheck

    if (name.length < 2) return { valid: false, error: 'Please provide your full name.' }
    if (phone && (phoneDigits.length < 7 || phoneDigits.length > 15)) {
      return { valid: false, error: 'Please provide a valid phone number.' }
    }
    if (!EMAIL_RE.test(email)) return { valid: false, error: 'Please provide a valid email address.' }
    if (subject.length < 2) return { valid: false, error: 'Please enter a valid enquiry subject.' }
    if (message.length < 10) return { valid: false, error: 'Please enter a message of at least 10 characters.' }

    return {
      valid: true,
      data: {
        formType,
        formName: 'Contact Us',
        fields: {
          name,
          phone: phone || 'Not provided',
          email,
          subject,
          message,
        },
      },
    }
  }

  if (formType === ENQUIRY_FORM_TYPES.QUOTE) {
    const name = sanitizeSingleLine(body.name, 120)
    const organisation = sanitizeSingleLine(body.organisation ?? '', 160)
    const phone = sanitizeSingleLine(body.phone, 30)
    const phoneDigits = phone.replace(/\D/g, '')
    const email = sanitizeSingleLine(body.email, 254).toLowerCase()
    const projectType = sanitizeSingleLine(body.projectType, 80)
    const location = sanitizeSingleLine(body.location ?? '', 200)
    const description = sanitizeString(body.description, 4000)

    const spamCheck = validateSpamGuards(body, [description])
    if (!spamCheck.valid) return spamCheck

    if (name.length < 2) return { valid: false, error: 'Please provide your full name.' }
    if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      return { valid: false, error: 'Please provide a valid phone number.' }
    }
    if (!EMAIL_RE.test(email)) return { valid: false, error: 'Please provide a valid email address.' }
    if (!ALLOWED_PROJECT_TYPES.includes(projectType)) {
      return { valid: false, error: 'Please select a valid service area.' }
    }
    if (description.length < 10) {
      return { valid: false, error: 'Please describe your project requirements (minimum 10 characters).' }
    }

    return {
      valid: true,
      data: {
        formType,
        formName: 'Get a Quote',
        fields: {
          name,
          organisation: organisation || 'Not provided',
          phone,
          email,
          projectType,
          location: location || 'Not provided',
          description,
        },
      },
    }
  }

  if (formType === ENQUIRY_FORM_TYPES.NIRMAAN_GURUKUL) {
    const bookingCheck = validateBookingPayload({
      fullName: body.fullName ?? body.name,
      mobile: body.mobile ?? body.phone,
      email: body.email,
      cityDistrict: body.cityDistrict,
      learningInterest: body.learningInterest ?? body.learningGoal ?? '',
      preferredTiming: body.preferredTiming ?? '',
      website: body.website,
      companyWebsite: body.companyWebsite,
      _hp: body._hp,
      formLoadedAt: body.formLoadedAt,
    })

    if (!bookingCheck.valid) return bookingCheck

    return {
      valid: true,
      data: {
        formType,
        formName: 'NIRMAAN GURUKUL Session Booking Enquiry',
        fields: {
          ...bookingCheck.data,
          paymentStatus: 'Enquiry Only (Payment Not Verified)',
        },
      },
    }
  }

  return { valid: false, error: 'Unsupported enquiry form type.' }
}

/**
 * Validates and sanitizes Career / Job Application submissions including optional Base64 resume attachment.
 */
export function validateCareerApplicationPayload(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { valid: false, error: 'Invalid career application payload.' }
  }

  const fullName = sanitizeSingleLine(body.fullName ?? body.name, 120)
  const phone = sanitizeSingleLine(body.phone ?? body.mobile, 30)
  const phoneDigits = phone.replace(/\D/g, '')
  const email = sanitizeSingleLine(body.email, 254).toLowerCase()
  const currentCity = sanitizeSingleLine(body.currentCity ?? body.location ?? '', 120)
  const qualifications = sanitizeSingleLine(body.qualifications ?? '', 160)
  const expectedCompensation = sanitizeSingleLine(body.expectedCompensation ?? '', 80)
  const coverNote = sanitizeString(body.coverNote ?? body.message ?? '', 3000)
  const experience = sanitizeSingleLine(body.experience, 60)

  const spamCheck = validateSpamGuards(body, [qualifications, expectedCompensation, coverNote])
  if (!spamCheck.valid) return spamCheck

  if (fullName.length < 2) {
    return { valid: false, error: 'Please provide your full name (minimum 2 characters).' }
  }
  if (phoneDigits.length < 10 || phoneDigits.length > 15) {
    return { valid: false, error: 'Please provide a valid 10-digit phone or WhatsApp number.' }
  }
  if (!EMAIL_RE.test(email)) {
    return { valid: false, error: 'Please provide a valid email address.' }
  }
  if (currentCity.length < 2) {
    return { valid: false, error: 'Please provide your current city or district.' }
  }

  const matched = findCareerCategoryAndRole(body.category, body.role)
  if (!matched) {
    return { valid: false, error: 'Please select a valid job category and role.' }
  }

  if (!EXPERIENCE_LEVELS.includes(experience)) {
    return { valid: false, error: 'Please select your total work experience.' }
  }

  let validatedResume = null
  if (body.resume !== undefined && body.resume !== null) {
    const resumeCheck = validateResumeFile(body.resume)
    if (!resumeCheck.valid) {
      return resumeCheck
    }
    validatedResume = resumeCheck.data
  }

  if (!validatedResume && coverNote.length < 10) {
    return {
      valid: false,
      error: 'Please upload your resume or provide at least 10 characters describing your experience and skills.',
    }
  }

  return {
    valid: true,
    data: {
      fullName,
      phone,
      email,
      currentCity,
      categoryId: matched.category.id,
      categoryName: matched.category.name,
      roleId: matched.role.id,
      roleTitle: matched.role.title,
      experience,
      qualifications: qualifications || 'Not provided',
      expectedCompensation: expectedCompensation || 'Not specified',
      coverNote: coverNote || 'See attached resume.',
      resume: validatedResume,
    },
  }
}
