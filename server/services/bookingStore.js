import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

/**
 * Booking & Payment Receipt repository for NIRMAAN GURUKUL sessions.
 * Supports atomic sequential receipt numbering (`NG-YYYY-000001`), duplicate-payment
 * idempotency, independent payment vs. receipt-email status tracking, and optional
 * atomic JSON persistence (disabled cleanly when `persistPath` is null/serverless).
 */
export function createBookingStore({ persistPath = null } = {}) {
  const byReference = new Map()
  const referenceByOrderId = new Map()
  const referenceByPaymentId = new Map()
  const referenceByReceiptNumber = new Map()
  const processedWebhookEvents = new Set()
  const nextSequenceByYear = new Map()
  const emailSendLocks = new Set()

  function loadFromDisk() {
    if (!persistPath) return
    try {
      if (!fs.existsSync(persistPath)) return
      const raw = fs.readFileSync(persistPath, 'utf8')
      if (!raw.trim()) return
      const snapshot = JSON.parse(raw)

      if (snapshot?.sequences && typeof snapshot.sequences === 'object') {
        for (const [year, nextVal] of Object.entries(snapshot.sequences)) {
          const num = Number(nextVal)
          if (Number.isInteger(num) && num >= 1) {
            nextSequenceByYear.set(year, num)
          }
        }
      }

      if (Array.isArray(snapshot?.bookings)) {
        for (const rec of snapshot.bookings) {
          if (!rec?.bookingReference) continue
          byReference.set(rec.bookingReference, rec)
          if (rec.razorpayOrderId) referenceByOrderId.set(rec.razorpayOrderId, rec.bookingReference)
          if (rec.razorpayPaymentId) referenceByPaymentId.set(rec.razorpayPaymentId, rec.bookingReference)
          if (rec.receiptNumber) referenceByReceiptNumber.set(rec.receiptNumber, rec.bookingReference)
        }
      }

      if (Array.isArray(snapshot?.processedWebhookEvents)) {
        for (const evtId of snapshot.processedWebhookEvents) {
          if (evtId) processedWebhookEvents.add(evtId)
        }
      }
    } catch {
      // Ignore corrupt/unreadable snapshot cleanly rather than crashing server boot
    }
  }

  function flushToDisk() {
    if (!persistPath) return
    try {
      const dir = path.dirname(persistPath)
      fs.mkdirSync(dir, { recursive: true })
      const payload = JSON.stringify(
        {
          sequences: Object.fromEntries(nextSequenceByYear.entries()),
          bookings: Array.from(byReference.values()),
          processedWebhookEvents: Array.from(processedWebhookEvents.values()).slice(-500),
        },
        null,
        2
      )
      const tmpPath = `${persistPath}.${process.pid}.tmp`
      fs.writeFileSync(tmpPath, payload, 'utf8')
      fs.renameSync(tmpPath, persistPath)
    } catch {
      // Serverless / read-only FS must never break payment verification
    }
  }

  loadFromDisk()

  function generateBookingReference() {
    const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '')
    const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase()
    return `NG-${datePart}-${randomPart}`
  }

  function allocateNextReceiptNumber(isoTimestamp) {
    const year = String(new Date(isoTimestamp).getUTCFullYear())
    let seq = nextSequenceByYear.get(year) || 1
    let candidate = `NG-${year}-${String(seq).padStart(6, '0')}`
    while (referenceByReceiptNumber.has(candidate)) {
      seq += 1
      candidate = `NG-${year}-${String(seq).padStart(6, '0')}`
    }
    nextSequenceByYear.set(year, seq + 1)
    return candidate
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
      paymentDate: null,
      receiptNumber: null,
      receiptGeneratedAt: null,
      receiptPdfFilename: null,
      receiptEmailStatus: 'Pending',
      receiptEmailError: null,
      receiptEmailSentAt: null,
      receiptEmailRecipient: email || null,
      internalNotifiedAt: null,
      failureReason: null,
      createdAt: now,
      updatedAt: now,
      verifiedAt: null,
    }

    byReference.set(bookingReference, record)
    if (razorpayOrderId) referenceByOrderId.set(razorpayOrderId, bookingReference)
    flushToDisk()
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

  function getBookingByPaymentId(paymentId) {
    const ref = referenceByPaymentId.get(paymentId)
    if (!ref) return null
    return getBookingByReference(ref)
  }

  function getBookingByReceiptNumber(receiptNumber) {
    const ref = referenceByReceiptNumber.get(receiptNumber)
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
    existing.paymentDate = existing.paymentDate || existing.verifiedAt
    if (razorpayPaymentId) {
      referenceByPaymentId.set(razorpayPaymentId, bookingReference)
    }
    flushToDisk()
    return { ...existing }
  }

  /**
   * Atomically settles a verified Razorpay payment and assigns exactly one unique
   * receipt number (`NG-YYYY-000001`), preventing duplicate receipts across callbacks/webhooks.
   */
  function issueVerifiedPaymentAndReceipt({
    bookingReference,
    razorpayOrderId,
    razorpayPaymentId,
    amount = 9900,
    currency = 'INR',
    paymentTimestamp = null,
    customerDetails = {},
  }) {
    // Check payment-ID idempotency first
    const existingRefByPay = razorpayPaymentId ? referenceByPaymentId.get(razorpayPaymentId) : null
    if (existingRefByPay) {
      const existingByPay = byReference.get(existingRefByPay)
      if (existingByPay && existingByPay.receiptNumber) {
        return { booking: { ...existingByPay }, duplicate: true, conflict: false }
      }
    }

    let existing =
      (bookingReference && byReference.get(bookingReference)) ||
      (razorpayOrderId && byReference.get(referenceByOrderId.get(razorpayOrderId))) ||
      null

    if (existing) {
      if (existing.paymentStatus === 'Paid' && existing.razorpayPaymentId) {
        if (existing.razorpayPaymentId === razorpayPaymentId) {
          if (!existing.receiptNumber) {
            const now = new Date().toISOString()
            const receiptNumber = allocateNextReceiptNumber(now)
            existing.receiptNumber = receiptNumber
            existing.receiptGeneratedAt = now
            existing.receiptPdfFilename = `NIRMAAN-GURUKUL-Receipt-${receiptNumber}.pdf`
            existing.receiptEmailStatus = existing.receiptEmailStatus || 'Pending'
            referenceByReceiptNumber.set(receiptNumber, existing.bookingReference)
            flushToDisk()
            return { booking: { ...existing }, duplicate: false, conflict: false }
          }
          return { booking: { ...existing }, duplicate: true, conflict: false }
        }
        return { booking: { ...existing }, duplicate: false, conflict: true }
      }
    } else {
      const refToUse = bookingReference || generateBookingReference()
      const now = new Date().toISOString()
      existing = {
        bookingReference: refToUse,
        fullName: customerDetails.fullName || 'Participant',
        mobile: customerDetails.mobile || '',
        email: customerDetails.email || '',
        cityDistrict: customerDetails.cityDistrict || '',
        learningInterest: customerDetails.learningInterest || '',
        preferredTiming: customerDetails.preferredTiming || '',
        razorpayOrderId,
        razorpayPaymentId: null,
        amount,
        currency,
        paymentStatus: 'Pending',
        paymentDate: null,
        receiptNumber: null,
        receiptGeneratedAt: null,
        receiptPdfFilename: null,
        receiptEmailStatus: 'Pending',
        receiptEmailError: null,
        receiptEmailSentAt: null,
        receiptEmailRecipient: customerDetails.email || null,
        internalNotifiedAt: null,
        failureReason: null,
        createdAt: now,
        updatedAt: now,
        verifiedAt: null,
      }
      byReference.set(refToUse, existing)
      if (razorpayOrderId) referenceByOrderId.set(razorpayOrderId, refToUse)
    }

    // Backfill customer contact fields only if missing on existing record
    if (!existing.fullName && customerDetails.fullName) existing.fullName = customerDetails.fullName
    if (!existing.mobile && customerDetails.mobile) existing.mobile = customerDetails.mobile
    if (!existing.email && customerDetails.email) {
      existing.email = customerDetails.email
      existing.receiptEmailRecipient = customerDetails.email
    }
    if (!existing.cityDistrict && customerDetails.cityDistrict) {
      existing.cityDistrict = customerDetails.cityDistrict
    }

    const now = new Date().toISOString()
    const resolvedPaymentDate = paymentTimestamp || existing.paymentDate || existing.verifiedAt || now
    const receiptNumber = existing.receiptNumber || allocateNextReceiptNumber(now)

    existing.razorpayPaymentId = razorpayPaymentId
    existing.paymentStatus = 'Paid'
    existing.failureReason = null
    existing.verifiedAt = existing.verifiedAt || now
    existing.paymentDate = resolvedPaymentDate
    existing.receiptNumber = receiptNumber
    existing.receiptGeneratedAt = existing.receiptGeneratedAt || now
    existing.receiptPdfFilename =
      existing.receiptPdfFilename || `NIRMAAN-GURUKUL-Receipt-${receiptNumber}.pdf`
    existing.receiptEmailStatus = existing.receiptEmailStatus || 'Pending'
    existing.receiptEmailRecipient = existing.receiptEmailRecipient || existing.email || null
    existing.updatedAt = now

    if (razorpayPaymentId) {
      referenceByPaymentId.set(razorpayPaymentId, existing.bookingReference)
    }
    referenceByReceiptNumber.set(receiptNumber, existing.bookingReference)
    flushToDisk()

    return { booking: { ...existing }, duplicate: false, conflict: false }
  }

  function updateReceiptEmailStatus({
    bookingReference,
    status,
    error = null,
    recipientEmail = null,
  }) {
    const existing = byReference.get(bookingReference)
    if (!existing) return null

    if (status !== 'Pending' && status !== 'Sent' && status !== 'Failed') {
      return { ...existing }
    }

    const now = new Date().toISOString()
    existing.receiptEmailStatus = status
    existing.receiptEmailError = status === 'Sent' ? null : error || existing.receiptEmailError
    if (recipientEmail) existing.receiptEmailRecipient = recipientEmail
    if (status === 'Sent') {
      existing.receiptEmailSentAt = existing.receiptEmailSentAt || now
    }
    existing.updatedAt = now
    flushToDisk()
    return { ...existing }
  }

  function acquireReceiptEmailLock(receiptNumber) {
    if (!receiptNumber || emailSendLocks.has(receiptNumber)) return false
    emailSendLocks.add(receiptNumber)
    return true
  }

  function releaseReceiptEmailLock(receiptNumber) {
    if (receiptNumber) emailSendLocks.delete(receiptNumber)
  }

  function markInternalNotified(bookingReference) {
    const existing = byReference.get(bookingReference)
    if (!existing) return null
    if (!existing.internalNotifiedAt) {
      existing.internalNotifiedAt = new Date().toISOString()
      existing.updatedAt = existing.internalNotifiedAt
      flushToDisk()
    }
    return { ...existing }
  }

  function listPaymentReceipts() {
    return Array.from(byReference.values())
      .filter((rec) => rec.paymentStatus === 'Paid' && rec.receiptNumber)
      .sort((a, b) => String(b.receiptGeneratedAt || b.createdAt).localeCompare(String(a.receiptGeneratedAt || a.createdAt)))
      .map((rec) => ({ ...rec }))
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
    flushToDisk()
    return { ...existing }
  }

  function hasProcessedWebhookEvent(eventId) {
    return Boolean(eventId && processedWebhookEvents.has(eventId))
  }

  function markWebhookEventProcessed(eventId) {
    if (eventId) {
      processedWebhookEvents.add(eventId)
      flushToDisk()
    }
  }

  return {
    generateBookingReference,
    createPendingBooking,
    getBookingByReference,
    getBookingByOrderId,
    getBookingByPaymentId,
    getBookingByReceiptNumber,
    markBookingPaid,
    issueVerifiedPaymentAndReceipt,
    updateReceiptEmailStatus,
    acquireReceiptEmailLock,
    releaseReceiptEmailLock,
    markInternalNotified,
    listPaymentReceipts,
    markBookingFailed,
    hasProcessedWebhookEvent,
    markWebhookEventProcessed,
  }
}
