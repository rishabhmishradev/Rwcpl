import crypto from 'node:crypto'

/**
 * In-memory booking & webhook idempotency store for NIRMAAN GURUKUL sessions.
 * NOTE: Because no SQL/NoSQL database is attached in this repository, bookings are stored
 * in memory per server process. Attach PostgreSQL or MongoDB here for multi-restart persistence.
 */
export function createBookingStore() {
  const byReference = new Map()
  const referenceByOrderId = new Map()
  const processedWebhookEvents = new Set()

  function generateBookingReference() {
    const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '')
    const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase()
    return `NG-${datePart}-${randomPart}`
  }

  function createPendingBooking({
    bookingReference = generateBookingReference(),
    fullName,
    mobile,
    email,
    cityDistrict,
    learningInterest,
    preferredTiming,
    razorpayOrderId,
    amount,
    currency,
  }) {
    const now = new Date().toISOString()
    const record = {
      bookingReference,
      fullName,
      mobile,
      email,
      cityDistrict,
      learningInterest: learningInterest || '',
      preferredTiming: preferredTiming || '',
      razorpayOrderId,
      razorpayPaymentId: null,
      amount,
      currency,
      paymentStatus: 'Pending',
      failureReason: null,
      createdAt: now,
      updatedAt: now,
      verifiedAt: null,
    }

    byReference.set(bookingReference, record)
    referenceByOrderId.set(razorpayOrderId, bookingReference)
    return { ...record }
  }

  function getBookingByReference(bookingReference) {
    const record = byReference.get(bookingReference)
    return record ? { ...record } : null
  }

  function getBookingByOrderId(orderId) {
    const ref = referenceByOrderId.get(orderId)
    if (!ref) return null
    return getBookingByReference(ref)
  }

  function markBookingPaid({ bookingReference, razorpayPaymentId }) {
    const existing = byReference.get(bookingReference)
    if (!existing) return null

    const now = new Date().toISOString()
    existing.razorpayPaymentId = razorpayPaymentId
    existing.paymentStatus = 'Paid'
    existing.failureReason = null
    existing.updatedAt = now
    existing.verifiedAt = existing.verifiedAt || now
    return { ...existing }
  }

  function markBookingFailed({ bookingReference, razorpayPaymentId = null, reason = null }) {
    const existing = byReference.get(bookingReference)
    if (!existing) return null

    // Fail-safe guard: never downgrade an already verified Paid booking to Failed
    if (existing.paymentStatus === 'Paid') {
      return { ...existing }
    }

    existing.razorpayPaymentId = razorpayPaymentId || existing.razorpayPaymentId
    existing.paymentStatus = 'Failed'
    existing.failureReason = reason || 'Payment was not completed.'
    existing.updatedAt = new Date().toISOString()
    return { ...existing }
  }

  function hasProcessedWebhookEvent(eventId) {
    return Boolean(eventId && processedWebhookEvents.has(eventId))
  }

  function markWebhookEventProcessed(eventId) {
    if (eventId) {
      processedWebhookEvents.add(eventId)
    }
  }

  return {
    generateBookingReference,
    createPendingBooking,
    getBookingByReference,
    getBookingByOrderId,
    markBookingPaid,
    markBookingFailed,
    hasProcessedWebhookEvent,
    markWebhookEventProcessed,
  }
}
