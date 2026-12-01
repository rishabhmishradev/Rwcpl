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
 * Builds the standardized payload sent to Google Apps Script Web App for rwcpl.finance@gmail.com.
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
  const senderEmail = safeFields.email || ''
  const senderPhone = safeFields.mobile || safeFields.phone || ''

  const detailSubject =
    safeFields.subject ||
    safeFields.projectType ||
    (safeFields.bookingReference ? `Booking ${safeFields.bookingReference}` : senderName)

  const subject = `[${formName}] ${detailSubject} — ${senderName}`
  const summaryLines = [
    `Form: ${formName}`,
    `Submission Date: ${submissionDate}`,
    `Submission Timestamp (UTC): ${submittedAt}`,
    `Recipient: ${recipientEmail}`,
    '---',
    ...Object.entries(safeFields).map(([key, value]) => `${key}: ${String(value)}`),
  ]

  return {
    recipientEmail,
    to: recipientEmail,
    formType,
    formName,
    submittedAt,
    submissionDate,
    submittedDateIST: submissionDate,
    subject,
    name: senderName,
    email: senderEmail,
    phone: senderPhone,
    message:
      safeFields.message ||
      safeFields.description ||
      safeFields.learningInterest ||
      safeFields.subject ||
      '',
    fields: safeFields,
    summaryText: summaryLines.join('\n'),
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
      submittedAt: payload.submittedAt,
      submissionDate: payload.submissionDate,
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
 * Factory producing an injectable enquiry notification service bound to backend config.
 */
export function createGoogleScriptNotifier({
  scriptUrl,
  recipientEmail = DEFAULT_ENQUIRY_RECIPIENT,
  fetchImpl = globalThis.fetch,
  timeoutMs = 15000,
} = {}) {
  return {
    isConfigured: () => isValidGoogleScriptUrl(scriptUrl),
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
  }
}
