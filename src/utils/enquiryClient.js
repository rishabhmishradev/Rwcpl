/**
 * Client-side enquiry submission and accessible field validation helpers.
 * All submissions go strictly through the backend `/api/enquiry` endpoint.
 */

export const EMAIL_INPUT_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export async function submitEnquiryNotification({
  formType,
  fields,
  honeypot = '',
  formLoadedAt,
}) {
  const response = await fetch('/api/enquiry', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      formType,
      ...fields,
      website: honeypot,
      formLoadedAt,
    }),
  })

  const payload = await response.json().catch(() => ({}))

  if (!response.ok || payload?.delivered !== true) {
    throw new Error(
      payload?.error ||
        'Unable to send your enquiry notification right now. Please try again.'
    )
  }

  return payload
}

export function focusFirstInvalidField(fieldOrder, errors, fieldRefs) {
  for (const key of fieldOrder) {
    if (errors[key] && fieldRefs.current?.[key]) {
      fieldRefs.current[key].focus()
      break
    }
  }
}
