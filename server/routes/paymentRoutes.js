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

/**
 * Builds Razorpay checkout, verification, failure tracking, and webhook endpoints.
 */
export function createPaymentRouter({
  config,
  razorpayClient,
  bookingStore,
  paymentRateLimiter,
  webhookRateLimiter,
  googleScriptNotifier = null,
}) {
  const router = express.Router()

  router.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      razorpayConfigured: Boolean(config.razorpayKeyId && config.razorpayKeySecret && razorpayClient),
      webhookConfigured: Boolean(config.razorpayWebhookSecret),
      enquiryEmailConfigured: Boolean(googleScriptNotifier?.isConfigured?.()),
      persistentDatabaseConfigured: false,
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

      // Return idempotently if already verified cleanly with the same payment ID
      if (booking.paymentStatus === 'Paid') {
        if (booking.razorpayPaymentId === razorpayPaymentId) {
          return res.json({
            verified: true,
            bookingReference: booking.bookingReference,
            paymentId: booking.razorpayPaymentId,
            orderId: booking.razorpayOrderId,
            amount: booking.amount,
            amountInr: SESSION_FEE_INR,
            currency: booking.currency,
            paymentStatus: 'Paid',
            verifiedAt: booking.verifiedAt,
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
    if (razorpayClient?.payments?.fetch) {
      try {
        const paymentRecord = await razorpayClient.payments.fetch(razorpayPaymentId)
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

    const updated = booking
      ? bookingStore.markBookingPaid({
          bookingReference,
          razorpayPaymentId,
        })
      : {
          bookingReference,
          razorpayPaymentId,
          razorpayOrderId,
          amount: SESSION_AMOUNT_PAISE,
          currency: SESSION_CURRENCY,
          paymentStatus: 'Paid',
          verifiedAt: new Date().toISOString(),
        }

    // Dispatch verified session booking notification strictly AFTER cryptographic verification.
    // Email notification outcome NEVER alters or overrides Razorpay verification status.
    let emailNotification = {
      delivered: false,
      error: 'Email notification service is not configured on the server.',
    }

    if (googleScriptNotifier?.isConfigured?.()) {
      try {
        const notifyFields = {
          bookingReference: updated.bookingReference,
          fullName: booking?.fullName || sanitizeSingleLine(req.body?.fullName || '', 120),
          mobile: booking?.mobile || sanitizeSingleLine(req.body?.mobile || '', 20),
          email: booking?.email || sanitizeSingleLine(req.body?.email || '', 254).toLowerCase(),
          cityDistrict: booking?.cityDistrict || sanitizeSingleLine(req.body?.cityDistrict || '', 120),
          learningInterest:
            booking?.learningInterest || sanitizeString(req.body?.learningInterest || '', 2000),
          preferredTiming:
            booking?.preferredTiming || sanitizeSingleLine(req.body?.preferredTiming || '', 120),
          amountInr: SESSION_FEE_INR,
          currency: SESSION_CURRENCY,
          paymentStatus: 'Paid (Verified via Razorpay HMAC)',
          razorpayOrderId: updated.razorpayOrderId,
          razorpayPaymentId: updated.razorpayPaymentId,
        }

        const notifyResult = await googleScriptNotifier.notify({
          formType: 'nirmaan-gurukul',
          formName: 'NIRMAAN GURUKUL Session Booking (₹99 Paid)',
          fields: notifyFields,
        })

        emailNotification = notifyResult.ok
          ? {
              delivered: true,
              submittedAt: notifyResult.submittedAt,
              submissionDate: notifyResult.submissionDate,
            }
          : {
              delivered: false,
              error:
                notifyResult.error ||
                'Payment verified, but booking email notification could not be confirmed.',
            }
      } catch {
        emailNotification = {
          delivered: false,
          error: 'Payment verified, but booking email notification encountered an error.',
        }
      }
    }

    return res.json({
      verified: true,
      bookingReference: updated.bookingReference,
      paymentId: updated.razorpayPaymentId,
      orderId: updated.razorpayOrderId,
      amount: updated.amount,
      amountInr: SESSION_FEE_INR,
      currency: updated.currency,
      paymentStatus: updated.paymentStatus,
      verifiedAt: updated.verifiedAt,
      emailNotification,
      persistentStorageNotice:
        'Verified via Razorpay signature check in current server session (attach PostgreSQL/MongoDB for permanent database storage).',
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

  router.post('/razorpay-webhook', webhookRateLimiter, (req, res) => {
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
          bookingStore.markBookingPaid({
            bookingReference: booking.bookingReference,
            razorpayPaymentId: paymentEntity?.id || booking.razorpayPaymentId,
          })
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
