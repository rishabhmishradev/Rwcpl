import express from 'express'
import {
  SESSION_AMOUNT_PAISE,
  SESSION_CURRENCY,
  SESSION_FEE_INR,
} from '../config/env.js'
import {
  verifyPaymentSignature,
  verifyWebhookSignature,
} from '../services/razorpayService.js'
import {
  maskEmail,
  maskMobile,
  sanitizeSingleLine,
  sanitizeString,
  validateBookingPayload,
  validateVerificationPayload,
} from '../utils/validation.js'

import { createReceiptCoordinator } from '../services/receiptCoordinator.js'

/**
 * Builds Razorpay checkout, verification, receipt PDF/email delivery, failure tracking, and webhook endpoints.
 */
export function createPaymentRouter({
  config,
  razorpayClient,
  bookingStore,
  paymentRateLimiter,
  webhookRateLimiter,
  googleScriptNotifier = null,
  receiptCoordinator = createReceiptCoordinator({ bookingStore, googleScriptNotifier }),
}) {
  const router = express.Router()

  router.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      razorpayConfigured: Boolean(config.razorpayKeyId && config.razorpayKeySecret && razorpayClient),
      webhookConfigured: Boolean(config.razorpayWebhookSecret),
      enquiryEmailConfigured: Boolean(googleScriptNotifier?.isConfigured?.()),
      receiptEmailConfigured: Boolean(googleScriptNotifier?.isReceiptEmailConfigured?.()),
      adminConfigured: Boolean(config.adminApiKey),
      persistentDatabaseConfigured: Boolean(config.bookingStorePath),
    })
  })

  router.post('/create-order', paymentRateLimiter, async (req, res) => {
    if (!razorpayClient || !config.razorpayKeyId || !config.razorpayKeySecret) {
      return res.status(503).json({
        error:
          'Payment gateway is not configured on the server. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.',
      })
    }

    const validation = validateBookingPayload(req.body)
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error })
    }

    const bookingReference = bookingStore.generateBookingReference()

    try {
      const order = await razorpayClient.orders.create({
        amount: SESSION_AMOUNT_PAISE,
        currency: SESSION_CURRENCY,
        receipt: bookingReference,
        notes: {
          initiative: 'NIRMAAN GURUKUL',
          sessionType: 'Introductory Session',
          bookingReference,
          cityDistrict: validation.data.cityDistrict,
        },
      })

      if (!order || !order.id || Number(order.amount) !== SESSION_AMOUNT_PAISE) {
        return res.status(502).json({
          error: 'Unable to verify created Razorpay order parameters.',
        })
      }

      bookingStore.createPendingBooking({
        bookingReference,
        fullName: validation.data.fullName,
        mobile: validation.data.mobile,
        email: validation.data.email,
        cityDistrict: validation.data.cityDistrict,
        learningInterest: validation.data.learningInterest,
        preferredTiming: validation.data.preferredTiming,
        razorpayOrderId: order.id,
        amount: SESSION_AMOUNT_PAISE,
        currency: SESSION_CURRENCY,
      })

      return res.status(201).json({
        bookingReference,
        orderId: order.id,
        amount: SESSION_AMOUNT_PAISE,
        amountInr: SESSION_FEE_INR,
        currency: SESSION_CURRENCY,
        keyId: config.razorpayKeyId,
        paymentStatus: 'Pending',
      })
    } catch (err) {
      const isAuthError = err?.statusCode === 401
      const statusCode = 502
      console.error('[Razorpay] Order creation error:', err?.error?.description || err?.message || 'Unknown error')
      return res.status(statusCode).json({
        error: isAuthError
          ? 'Razorpay authentication failed (401). Please regenerate an active Test Mode Key ID and Key Secret in your Razorpay Dashboard and update .env.'
          : 'Unable to initiate payment order at the moment. Please verify Razorpay configuration and try again.',
      })
    }
  })

  router.post('/verify-payment', paymentRateLimiter, async (req, res) => {
    if (!config.razorpayKeySecret) {
      return res.status(503).json({
        error: 'Payment verification key is not configured on the server.',
      })
    }

    const validation = validateVerificationPayload(req.body)
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error })
    }

    const {
      bookingReference,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    } = validation.data

    const booking = bookingStore.getBookingByReference(bookingReference)

    // Bind order strictly to the booking record when present in this instance's store
    if (booking) {
      if (booking.razorpayOrderId !== razorpayOrderId) {
        return res.status(400).json({
          error: 'Order ID does not belong to this booking reference.',
        })
      }
      if (booking.amount !== SESSION_AMOUNT_PAISE || booking.currency !== SESSION_CURRENCY) {
        return res.status(400).json({
          error: 'Order amount or currency mismatch.',
        })
      }

      // Return idempotently if already verified cleanly with the same payment ID (no duplicate receipt)
      if (booking.paymentStatus === 'Paid') {
        if (booking.razorpayPaymentId === razorpayPaymentId) {
          const settled = await receiptCoordinator.finalizeVerifiedPayment({
            bookingReference: booking.bookingReference,
            razorpayOrderId: booking.razorpayOrderId,
            razorpayPaymentId: booking.razorpayPaymentId,
            amount: booking.amount,
            currency: booking.currency,
          })
          return res.json({
            verified: true,
            duplicate: true,
            bookingReference: settled.booking.bookingReference,
            paymentId: settled.booking.razorpayPaymentId,
            orderId: settled.booking.razorpayOrderId,
            amount: settled.booking.amount,
            amountInr: SESSION_FEE_INR,
            currency: settled.booking.currency,
            paymentStatus: 'Paid',
            verifiedAt: settled.booking.verifiedAt,
            paymentDate: settled.booking.paymentDate || settled.booking.verifiedAt,
            receiptNumber: settled.booking.receiptNumber,
            receiptGeneratedAt: settled.booking.receiptGeneratedAt,
            receiptPdfFilename: settled.booking.receiptPdfFilename,
            receiptEmailStatus: settled.booking.receiptEmailStatus,
            emailNotification: settled.emailNotification,
          })
        }
        return res.status(409).json({
          error: 'This booking has already been settled with another payment.',
        })
      }
    }

    const isSignatureValid = verifyPaymentSignature({
      orderId: razorpayOrderId,
      paymentId: razorpayPaymentId,
      signature: razorpaySignature,
      keySecret: config.razorpayKeySecret,
    })

    if (!isSignatureValid) {
      return res.status(400).json({
        verified: false,
        error: 'Payment signature verification failed.',
      })
    }

    // In serverless deployments (e.g., Vercel), verify-payment may hit a fresh instance
    // without the in-memory Pending booking; verify order ownership directly via Razorpay Orders API.
    if (!booking) {
      if (!razorpayClient?.orders?.fetch) {
        return res.status(404).json({
          error: 'Booking reference not found.',
        })
      }

      try {
        const orderRecord = await razorpayClient.orders.fetch(razorpayOrderId)
        const orderBookingRef =
          orderRecord?.receipt || orderRecord?.notes?.bookingReference || ''
        if (
          !orderRecord ||
          orderBookingRef !== bookingReference ||
          Number(orderRecord.amount) !== SESSION_AMOUNT_PAISE ||
          String(orderRecord.currency).toUpperCase() !== SESSION_CURRENCY
        ) {
          return res.status(400).json({
            verified: false,
            error: 'Order ID does not match this booking reference or ₹99 session parameters.',
          })
        }
      } catch (err) {
        console.error('[Razorpay] Order fetch verification failed:', err?.message || 'Unknown error')
        return res.status(502).json({
          verified: false,
          error: 'Could not confirm order details with payment gateway.',
        })
      }
    }

    // Cross-check payment details with Razorpay Payments API when available
    let paymentRecord = null
    if (razorpayClient?.payments?.fetch) {
      try {
        paymentRecord = await razorpayClient.payments.fetch(razorpayPaymentId)
        if (
          paymentRecord &&
          (paymentRecord.order_id !== razorpayOrderId ||
            Number(paymentRecord.amount) !== SESSION_AMOUNT_PAISE ||
            String(paymentRecord.currency).toUpperCase() !== SESSION_CURRENCY)
        ) {
          return res.status(400).json({
            verified: false,
            error: 'Gateway payment details do not match this ₹99 session order.',
          })
        }
      } catch (err) {
        console.error('[Razorpay] Payment fetch cross-check failed:', err?.message || 'Unknown error')
        return res.status(502).json({
          verified: false,
          error: 'Could not confirm payment state with payment gateway.',
        })
      }
    }

    const customerDetails = {
      fullName: booking?.fullName || sanitizeSingleLine(req.body?.fullName || '', 120),
      mobile: booking?.mobile || sanitizeSingleLine(req.body?.mobile || '', 20),
      email: booking?.email || sanitizeSingleLine(req.body?.email || '', 254).toLowerCase(),
      cityDistrict: booking?.cityDistrict || sanitizeSingleLine(req.body?.cityDistrict || '', 120),
      learningInterest:
        booking?.learningInterest || sanitizeString(req.body?.learningInterest || '', 2000),
      preferredTiming:
        booking?.preferredTiming || sanitizeSingleLine(req.body?.preferredTiming || '', 120),
    }

    const paymentTimestamp = paymentRecord?.created_at
      ? new Date(Number(paymentRecord.created_at) * 1000).toISOString()
      : null

    const settled = await receiptCoordinator.finalizeVerifiedPayment({
      bookingReference,
      razorpayOrderId,
      razorpayPaymentId,
      amount: SESSION_AMOUNT_PAISE,
      currency: SESSION_CURRENCY,
      paymentTimestamp,
      customerDetails,
    })

    if (settled.conflict) {
      return res.status(409).json({
        error: 'This booking has already been settled with another payment.',
      })
    }

    return res.json({
      verified: true,
      bookingReference: settled.booking.bookingReference,
      paymentId: settled.booking.razorpayPaymentId,
      orderId: settled.booking.razorpayOrderId,
      amount: settled.booking.amount,
      amountInr: SESSION_FEE_INR,
      currency: settled.booking.currency,
      paymentStatus: settled.booking.paymentStatus,
      verifiedAt: settled.booking.verifiedAt,
      paymentDate: settled.booking.paymentDate || settled.booking.verifiedAt,
      receiptNumber: settled.booking.receiptNumber,
      receiptGeneratedAt: settled.booking.receiptGeneratedAt,
      receiptPdfFilename: settled.booking.receiptPdfFilename,
      receiptEmailStatus: settled.booking.receiptEmailStatus,
      emailNotification: settled.emailNotification,
      persistentStorageNotice: config.bookingStorePath
        ? 'Verified via Razorpay signature check and persisted locally (attach PostgreSQL/MongoDB for multi-region cloud persistence).'
        : 'Verified via Razorpay signature check in current server session (attach PostgreSQL/MongoDB for permanent cloud storage).',
    })
  })

  // Allows verified Paid booking holders to download their A4 receipt PDF cleanly
  router.post('/receipt-pdf', paymentRateLimiter, async (req, res) => {
    const bookingReference = sanitizeSingleLine(req.body?.bookingReference, 64)
    const razorpayOrderId = sanitizeSingleLine(req.body?.razorpayOrderId, 80)
    const razorpayPaymentId = sanitizeSingleLine(req.body?.razorpayPaymentId, 80)

    if (!bookingReference || !razorpayOrderId || !razorpayPaymentId) {
      return res.status(400).json({ error: 'Booking reference, order ID, and payment ID are required.' })
    }

    const booking = bookingStore.getBookingByReference(bookingReference)
    if (
      !booking ||
      booking.paymentStatus !== 'Paid' ||
      booking.razorpayOrderId !== razorpayOrderId ||
      booking.razorpayPaymentId !== razorpayPaymentId ||
      !booking.receiptNumber
    ) {
      return res.status(404).json({ error: 'Verified payment receipt not found.' })
    }

    try {
      const pdf = await receiptCoordinator.generatePdf(booking)
      res.setHeader('Content-Type', 'application/pdf')
      res.setHeader('Content-Disposition', `attachment; filename="${pdf.filename}"`)
      return res.send(pdf.buffer)
    } catch {
      return res.status(500).json({ error: 'Unable to generate PDF receipt right now.' })
    }
  })

  // Allows verified Paid booking holders to retry customer receipt email delivery without duplicating receipts
  router.post('/retry-receipt-email', paymentRateLimiter, async (req, res) => {
    const bookingReference = sanitizeSingleLine(req.body?.bookingReference, 64)
    const razorpayOrderId = sanitizeSingleLine(req.body?.razorpayOrderId, 80)
    const razorpayPaymentId = sanitizeSingleLine(req.body?.razorpayPaymentId, 80)

    if (!bookingReference || !razorpayOrderId || !razorpayPaymentId) {
      return res.status(400).json({ error: 'Booking reference, order ID, and payment ID are required.' })
    }

    const booking = bookingStore.getBookingByReference(bookingReference)
    if (
      !booking ||
      booking.paymentStatus !== 'Paid' ||
      booking.razorpayOrderId !== razorpayOrderId ||
      booking.razorpayPaymentId !== razorpayPaymentId ||
      !booking.receiptNumber
    ) {
      return res.status(404).json({ error: 'Verified payment receipt not found.' })
    }

    const result = await receiptCoordinator.retryReceiptEmail(booking)
    return res.status(result.ok ? 200 : 502).json({
      receiptNumber: booking.receiptNumber,
      paymentStatus: booking.paymentStatus,
      receiptEmailStatus: result.booking?.receiptEmailStatus || 'Failed',
      emailNotification: result.emailNotification,
    })
  })

  router.post('/mark-payment-failed', paymentRateLimiter, (req, res) => {
    const bookingReference = sanitizeString(req.body?.bookingReference, 64)
    const razorpayOrderId = sanitizeString(req.body?.razorpayOrderId, 80)
    const razorpayPaymentId = sanitizeString(req.body?.razorpayPaymentId, 80) || null
    const reason = sanitizeString(req.body?.reason, 240) || 'Payment failed or was cancelled.'

    if (!bookingReference || !razorpayOrderId) {
      return res.status(400).json({ error: 'Booking reference and order ID are required.' })
    }

    const booking = bookingStore.getBookingByReference(bookingReference)
    if (!booking || booking.razorpayOrderId !== razorpayOrderId) {
      return res.status(404).json({ error: 'Matching booking order not found.' })
    }

    const updated = bookingStore.markBookingFailed({
      bookingReference,
      razorpayPaymentId,
      reason,
    })

    return res.json({
      bookingReference: updated.bookingReference,
      paymentStatus: updated.paymentStatus,
    })
  })

  router.get('/booking/:bookingReference', paymentRateLimiter, (req, res) => {
    const bookingReference = sanitizeString(req.params.bookingReference, 64)
    const booking = bookingStore.getBookingByReference(bookingReference)
    if (!booking) {
      return res.status(404).json({ error: 'Booking reference not found.' })
    }

    return res.json({
      bookingReference: booking.bookingReference,
      fullName: booking.fullName,
      mobile: maskMobile(booking.mobile),
      email: maskEmail(booking.email),
      cityDistrict: booking.cityDistrict,
      amount: booking.amount,
      amountInr: SESSION_FEE_INR,
      currency: booking.currency,
      paymentStatus: booking.paymentStatus,
      razorpayOrderId: booking.razorpayOrderId,
      razorpayPaymentId: booking.razorpayPaymentId,
      createdAt: booking.createdAt,
      verifiedAt: booking.verifiedAt,
    })
  })

  router.post('/razorpay-webhook', webhookRateLimiter, async (req, res) => {
    if (!config.razorpayWebhookSecret) {
      return res.status(503).json({
        error: 'Webhook secret is not configured on the server.',
      })
    }

    const signature = req.get('x-razorpay-signature')
    const eventId = sanitizeString(req.get('x-razorpay-event-id') || '', 120)
    const rawBody = Buffer.isBuffer(req.body)
      ? req.body
      : Buffer.from(typeof req.body === 'string' ? req.body : '', 'utf8')

    if (!verifyWebhookSignature({ rawBody, signature, webhookSecret: config.razorpayWebhookSecret })) {
      return res.status(400).json({ error: 'Invalid webhook signature.' })
    }

    if (eventId && bookingStore.hasProcessedWebhookEvent(eventId)) {
      return res.json({ received: true, duplicate: true })
    }

    let payload
    try {
      payload = JSON.parse(rawBody.toString('utf8'))
    } catch {
      return res.status(400).json({ error: 'Malformed webhook JSON payload.' })
    }

    const eventType = payload?.event
    const paymentEntity = payload?.payload?.payment?.entity
    const orderEntity = payload?.payload?.order?.entity
    const orderId = paymentEntity?.order_id || orderEntity?.id

    if (orderId) {
      const booking = bookingStore.getBookingByOrderId(orderId)
      if (booking) {
        if (
          (eventType === 'payment.captured' || eventType === 'order.paid') &&
          Number(paymentEntity?.amount ?? orderEntity?.amount) === SESSION_AMOUNT_PAISE &&
          String(paymentEntity?.currency ?? orderEntity?.currency).toUpperCase() === SESSION_CURRENCY
        ) {
          const paymentId = paymentEntity?.id || booking.razorpayPaymentId
          if (paymentId) {
            const paymentTimestamp = paymentEntity?.created_at
              ? new Date(Number(paymentEntity.created_at) * 1000).toISOString()
              : null
            await receiptCoordinator.finalizeVerifiedPayment({
              bookingReference: booking.bookingReference,
              razorpayOrderId: booking.razorpayOrderId,
              razorpayPaymentId: paymentId,
              amount: SESSION_AMOUNT_PAISE,
              currency: SESSION_CURRENCY,
              paymentTimestamp,
            })
          }
        } else if (eventType === 'payment.failed') {
          bookingStore.markBookingFailed({
            bookingReference: booking.bookingReference,
            razorpayPaymentId: paymentEntity?.id || null,
            reason: sanitizeString(paymentEntity?.error_description || 'Payment failed', 240),
          })
        }
      }
    }

    if (eventId) {
      bookingStore.markWebhookEventProcessed(eventId)
    }

    return res.json({ received: true, duplicate: false })
  })

  return router
}
