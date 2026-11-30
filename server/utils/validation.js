import { SESSION_AMOUNT_PAISE, SESSION_CURRENCY } from '../config/env.js'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const SAFE_ID_RE = /^[A-Za-z0-9_-]{4,80}$/
const SIGNATURE_HEX_RE = /^[a-f0-9]{64}$/i

/**
 * Strips control characters and trims strings cleanly to bounded length.
 */
export function sanitizeString(value, maxLength = 200) {
  if (typeof value !== 'string') return ''
  return value.replace(/[\u0000-\u001F\u007F<>]/g, '').trim().slice(0, maxLength)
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

  const fullName = sanitizeString(body.fullName, 120)
  const rawMobile = sanitizeString(body.mobile, 20)
  const mobileDigits = rawMobile.replace(/\D/g, '')
  const email = sanitizeString(body.email, 160).toLowerCase()
  const cityDistrict = sanitizeString(body.cityDistrict, 120)
  const learningInterest = sanitizeString(
    body.learningInterest ?? body.learningGoal ?? '',
    2000
  )
  const preferredTiming = sanitizeString(body.preferredTiming ?? '', 120)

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
