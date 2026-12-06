import { DEFAULT_ENQUIRY_RECIPIENT } from '../config/env.js'

const SENSITIVE_KEY_RE = /(secret|signature|password|token|apikey|authorization|cookie)/i
const APPS_SCRIPT_PATH_RE = /^\/macros\/s\/[A-Za-z0-9_-]{10,}\/(exec|dev)$/

/**
 * Validates that GOOGLE_SCRIPT_URL points strictly to a Google Apps Script Web App deployment.
 */
export function isValidGoogleScriptUrl(rawUrl) {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) {
    return false
  }
  try {
    const parsed = new URL(rawUrl.trim())
    return (
      parsed.protocol === 'https:' &&
      parsed.hostname === 'script.google.com' &&
      APPS_SCRIPT_PATH_RE.test(parsed.pathname)
    )
  } catch {
    return false
  }
}

/**
 * Strips any secret or signature-like keys before building external email notifications.
 */
export function redactSensitiveFields(fields = {}) {
  const safe = {}
  for (const [key, value] of Object.entries(fields || {})) {
    if (SENSITIVE_KEY_RE.test(key)) continue
    if (value === undefined || value === null || value === '') continue
    safe[key] = typeof value === 'string' ? value.trim() : value
  }
  return safe
}

function formatSubmissionDate(isoTimestamp) {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(isoTimestamp))
}

/**
 * Builds a clean, human-readable flat payload sent to Google Apps Script for rwcpl.finance@gmail.com.
 * Uses plain readable top-level keys (no nested objects or redundant technical metadata).
 */
export function buildEnquiryNotificationPayload({
  formType,
  formName,
  recipientEmail = DEFAULT_ENQUIRY_RECIPIENT,
  fields = {},
  submittedAt = new Date().toISOString(),
}) {
  const safeFields = redactSensitiveFields(fields)
  const submissionDate = `${formatSubmissionDate(submittedAt)} IST`
  const senderName = safeFields.fullName || safeFields.name || 'Website Visitor'
  const senderEmail = safeFields.email || 'Not provided'
  const senderPhone = safeFields.mobile || safeFields.phone || 'Not provided'
  const paymentStatus = safeFields.paymentStatus || 'Enquiry Only (No Payment)'

  const detailSubject =
    safeFields.subject ||
    safeFields.projectType ||
    (safeFields.receiptNumber ? `Receipt ${safeFields.receiptNumber}` : null) ||
    (safeFields.bookingReference ? `Booking ${safeFields.bookingReference}` : senderName)

  const subject = `[${formName}] ${detailSubject} — ${senderName}`
  const detailsText =
    safeFields.message || safeFields.description || safeFields.learningInterest || ''

  return {
    subject,
    Form: formName,
    Name: senderName,
    'Payment Status': paymentStatus,
    ...(safeFields.receiptNumber ? { 'Receipt Number': safeFields.receiptNumber } : {}),
    ...(safeFields.bookingReference ? { 'Booking Reference': safeFields.bookingReference } : {}),
    ...(safeFields.razorpayPaymentId ? { 'Razorpay Payment ID': safeFields.razorpayPaymentId } : {}),
    ...(safeFields.razorpayOrderId ? { 'Razorpay Order ID': safeFields.razorpayOrderId } : {}),
    'Mobile / Phone': senderPhone,
    Email: senderEmail,
    ...(safeFields.organisation ? { Organisation: safeFields.organisation } : {}),
    ...(safeFields.projectType ? { 'Service Area': safeFields.projectType } : {}),
    ...(safeFields.location ? { 'Project Location': safeFields.location } : {}),
    ...(safeFields.cityDistrict ? { 'City / District': safeFields.cityDistrict } : {}),
    ...(safeFields.subject ? { Subject: safeFields.subject } : {}),
    ...(safeFields.preferredTiming ? { 'Preferred Timing': safeFields.preferredTiming } : {}),
    ...(detailsText ? { 'Message / Details': detailsText } : {}),
    Date: submissionDate,
    // Keep non-enumerable or omitted metadata cleanly? Avoid extra top-level keys so Apps Script loops stay neat
  }
}

/**
 * Builds verified customer payment receipt email payload with Base64 PDF attachment.
 * Never includes Razorpay secrets, signatures, or unverified payment fields.
 */
export function buildCustomerReceiptEmailPayload({
  booking,
  pdfBase64,
  pdfFilename,
  sharedSecret = '',
}) {
  const customerName = String(booking?.fullName || 'Participant').trim() || 'Participant'
  const customerEmail = String(booking?.email || '').trim().toLowerCase()
  const subject = 'Your NIRMAAN GURUKUL Payment Receipt – ₹99'
  const body = [
    `Dear ${customerName},`,
    '',
    'Thank you for registering for the NIRMAAN GURUKUL Introductory Learning Session.',
    '',
    'We have successfully received your payment of ₹99.',
    '',
    'Please find your payment receipt attached to this email.',
    'Our team will share the session scheduling details separately.',
    '',
    'Thank you,',
    'NIRMAAN GURUKUL',
  ].join('\n')

  return {
    action: 'payment_receipt',
    sharedSecret,
    recipientEmail: customerEmail,
    to: customerEmail,
    subject,
    body,
    pdfFilename,
    pdfBase64,
    receiptNumber: booking.receiptNumber,
    bookingReference: booking.bookingReference,
  }
}

/**
 * Builds structured career / job application payload with optional sanitized resume attachment.
 */
export function buildCareerApplicationEmailPayload({
  application,
  sharedSecret = '',
  submittedAt = new Date().toISOString(),
}) {
  const submissionDate = `${formatSubmissionDate(submittedAt)} IST`
  const hasResume = Boolean(application?.resume?.base64)
  const subject = `[Career Application] ${application.roleTitle} — ${application.fullName}`

  return {
    action: 'career_application',
    sharedSecret,
    subject,
    Form: 'Career Application',
    Name: application.fullName,
    'Payment Status': hasResume
      ? `Job Application · Resume Attached (${application.resume.filename}, ${application.resume.sizeLabel})`
      : 'Job Application · No Resume File Attached',
    'Mobile / Phone': application.phone,
    Email: application.email,
    'City / District': application.currentCity,
    'Job Category': application.categoryName,
    'Applied Role': application.roleTitle,
    Experience: application.experience,
    Qualifications: application.qualifications,
    'Expected Compensation': application.expectedCompensation,
    'Message / Details': application.coverNote,
    Date: submissionDate,
    submittedAt,
    ...(hasResume
      ? {
          resumeFilename: application.resume.filename,
          resumeMimeType: application.resume.mimeType,
          resumeBase64: application.resume.base64,
          resumeSizeLabel: application.resume.sizeLabel,
        }
      : {}),
  }
}

/**
 * Dispatches an enquiry payload to Google Apps Script and verifies genuine delivery confirmation.
 */
export async function sendGoogleScriptNotification({
  scriptUrl,
  payload,
  fetchImpl = globalThis.fetch,
  timeoutMs = 15000,
}) {
  if (!isValidGoogleScriptUrl(scriptUrl)) {
    return {
      ok: false,
      configured: false,
      error: 'Email notification service is not configured on the server.',
    }
  }

  if (typeof fetchImpl !== 'function') {
    return {
      ok: false,
      configured: true,
      error: 'Server HTTP client is unavailable.',
    }
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)

  try {
    const response = await fetchImpl(scriptUrl.trim(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/plain, */*',
      },
      body: JSON.stringify(payload),
      redirect: 'follow',
      signal: controller.signal,
    })

    const rawText = (await response.text().catch(() => '')).trim()

    if (!response.ok) {
      return {
        ok: false,
        configured: true,
        status: response.status,
        error: `Email notification endpoint returned HTTP ${response.status}.`,
      }
    }

    if (/^<!doctype\s+html/i.test(rawText) || /<html[\s>]/i.test(rawText)) {
      return {
        ok: false,
        configured: true,
        status: 502,
        error: 'Email notification endpoint returned an HTML error or sign-in page instead of confirmation.',
      }
    }

    if (/^error[:\s]/i.test(rawText)) {
      return {
        ok: false,
        configured: true,
        status: 502,
        error: rawText.slice(0, 200),
      }
    }

    let parsedJson = null
    if (rawText.startsWith('{') || rawText.startsWith('[')) {
      try {
        parsedJson = JSON.parse(rawText)
      } catch {
        return {
          ok: false,
          configured: true,
          status: 502,
          error: 'Email notification endpoint returned malformed JSON.',
        }
      }

      if (
        parsedJson &&
        (parsedJson.ok === false ||
          parsedJson.success === false ||
          parsedJson.status === 'error' ||
          parsedJson.result === 'error' ||
          Boolean(parsedJson.error))
      ) {
        return {
          ok: false,
          configured: true,
          status: 502,
          error:
            String(parsedJson.error || parsedJson.message || 'Email notification failed.'),
        }
      }
    }

    return {
      ok: true,
      configured: true,
      status: response.status,
      submittedAt: payload.submittedAt || new Date().toISOString(),
      submissionDate: payload.Date || payload.submissionDate || '',
      scriptResponse: parsedJson ?? rawText.slice(0, 160),
    }
  } catch (err) {
    const isAbort = err?.name === 'AbortError'
    return {
      ok: false,
      configured: true,
      status: isAbort ? 504 : 502,
      error: isAbort
        ? 'Email notification request timed out. Please try again.'
        : 'Unable to reach the email notification service. Please try again.',
    }
  } finally {
    clearTimeout(timer)
  }
}

/**
 * Factory producing an injectable enquiry + customer receipt PDF email service bound to backend config.
 */
export function createGoogleScriptNotifier({
  scriptUrl,
  sharedSecret = '',
  recipientEmail = DEFAULT_ENQUIRY_RECIPIENT,
  fetchImpl = globalThis.fetch,
  timeoutMs = 15000,
} = {}) {
  return {
    isConfigured: () => isValidGoogleScriptUrl(scriptUrl),
    isReceiptEmailConfigured: () =>
      isValidGoogleScriptUrl(scriptUrl) && Boolean(String(sharedSecret || '').trim()),
    getRecipientEmail: () => recipientEmail,
    async notify({ formType, formName, fields }) {
      const payload = buildEnquiryNotificationPayload({
        formType,
        formName,
        recipientEmail,
        fields,
      })
      return sendGoogleScriptNotification({
        scriptUrl,
        payload,
        fetchImpl,
        timeoutMs,
      })
    },
    async sendCustomerReceipt({ booking, pdfBase64, pdfFilename }) {
      if (!isValidGoogleScriptUrl(scriptUrl)) {
        return {
          ok: false,
          configured: false,
          error: 'Google Apps Script URL is not configured on the server.',
        }
      }
      if (!String(sharedSecret || '').trim()) {
        return {
          ok: false,
          configured: false,
          error: 'GOOGLE_SCRIPT_SECRET is not configured on the server.',
        }
      }
      if (!booking || booking.paymentStatus !== 'Paid' || !booking.receiptNumber) {
        return {
          ok: false,
          configured: true,
          error: 'Cannot email a receipt for an unverified or unpaid booking.',
        }
      }
      if (!booking.email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(booking.email)) {
        return {
          ok: false,
          configured: true,
          error: 'Verified customer email address is missing or invalid.',
        }
      }
      if (!pdfBase64 || !pdfFilename) {
        return {
          ok: false,
          configured: true,
          error: 'Generated receipt PDF content is missing.',
        }
      }

      const payload = buildCustomerReceiptEmailPayload({
        booking,
        pdfBase64,
        pdfFilename,
        sharedSecret,
      })
      return sendGoogleScriptNotification({
        scriptUrl,
        payload,
        fetchImpl,
        timeoutMs,
      })
    },
    async sendCareerApplication({ application }) {
      if (!isValidGoogleScriptUrl(scriptUrl)) {
        return {
          ok: false,
          configured: false,
          error: 'Career application email service is not configured on the server.',
        }
      }
      if (!String(sharedSecret || '').trim()) {
        return {
          ok: false,
          configured: false,
          error: 'GOOGLE_SCRIPT_SECRET is not configured on the server.',
        }
      }

      const payload = buildCareerApplicationEmailPayload({
        application,
        sharedSecret,
      })
      return sendGoogleScriptNotification({
        scriptUrl,
        payload,
        fetchImpl,
        timeoutMs: Math.max(timeoutMs, 25000),
      })
    },
  }
}
