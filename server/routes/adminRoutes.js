import crypto from 'node:crypto'
import express from 'express'
import { sanitizeSingleLine } from '../utils/validation.js'

function timingSafeBearerMatch(providedHeader, expectedSecret) {
  if (!providedHeader || !expectedSecret) return false
  const match = String(providedHeader).match(/^Bearer\s+(.+)$/i)
  const token = match ? match[1].trim() : ''
  if (!token) return false

  const a = Buffer.from(token, 'utf8')
  const b = Buffer.from(expectedSecret, 'utf8')
  if (a.length !== b.length) return false
  return crypto.timingSafeEqual(a, b)
}

/**
 * Protected Payment Receipts Admin API (requires configured Bearer ADMIN_API_KEY).
 * Supports listing verified receipts, viewing/downloading PDFs, and retrying failed emails.
 */
export function createAdminRouter({
  config,
  bookingStore,
  receiptCoordinator,
  paymentRateLimiter,
}) {
  const router = express.Router()

  router.use('/admin', (req, res, next) => {
    if (!config.adminApiKey) {
      return res.status(503).json({
        error: 'Admin authentication key is not configured on the server.',
      })
    }

    if (!timingSafeBearerMatch(req.get('authorization'), config.adminApiKey)) {
      return res.status(401).json({
        error: 'Unauthorized admin request.',
      })
    }

    next()
  })

  router.get('/admin/receipts', paymentRateLimiter, (_req, res) => {
    const receipts = bookingStore.listPaymentReceipts().map((rec) => ({
      bookingReference: rec.bookingReference,
      customerName: rec.fullName,
      email: rec.email,
      mobile: rec.mobile,
      receiptNumber: rec.receiptNumber,
      amount: rec.amount,
      amountInr: rec.amount ? rec.amount / 100 : 99,
      currency: rec.currency,
      paymentStatus: rec.paymentStatus,
      receiptEmailStatus: rec.receiptEmailStatus,
      receiptEmailError: rec.receiptEmailError,
      paymentDate: rec.paymentDate || rec.verifiedAt,
      receiptGeneratedAt: rec.receiptGeneratedAt,
      razorpayOrderId: rec.razorpayOrderId,
      razorpayPaymentId: rec.razorpayPaymentId,
    }))

    return res.json({ receipts })
  })

  router.get('/admin/receipts/:receiptNumber/pdf', paymentRateLimiter, async (req, res) => {
    const receiptNumber = sanitizeSingleLine(req.params.receiptNumber, 64)
    const booking = bookingStore.getBookingByReceiptNumber(receiptNumber)

    if (!booking || booking.paymentStatus !== 'Paid') {
      return res.status(404).json({ error: 'Verified payment receipt not found.' })
    }

    try {
      const pdf = await receiptCoordinator.generatePdf(booking)
      const isDownload = req.query.download === '1' || req.query.download === 'true'
      res.setHeader('Content-Type', 'application/pdf')
      res.setHeader(
        'Content-Disposition',
        `${isDownload ? 'attachment' : 'inline'}; filename="${pdf.filename}"`
      )
      return res.send(pdf.buffer)
    } catch {
      return res.status(500).json({ error: 'Failed to generate receipt PDF.' })
    }
  })

  router.post('/admin/receipts/:receiptNumber/retry-email', paymentRateLimiter, async (req, res) => {
    const receiptNumber = sanitizeSingleLine(req.params.receiptNumber, 64)
    const booking = bookingStore.getBookingByReceiptNumber(receiptNumber)

    if (!booking || booking.paymentStatus !== 'Paid') {
      return res.status(404).json({ error: 'Verified payment receipt not found.' })
    }

    const result = await receiptCoordinator.retryReceiptEmail(booking)
    return res.status(result.ok ? 200 : 502).json({
      receiptNumber: booking.receiptNumber,
      paymentStatus: booking.paymentStatus,
      emailNotification: result.emailNotification,
    })
  })

  return router
}
