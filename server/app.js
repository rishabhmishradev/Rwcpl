import express from 'express'
import { loadConfig } from './config/env.js'
import { createBookingStore } from './services/bookingStore.js'
import { createRazorpayClient } from './services/razorpayService.js'
import { createGoogleScriptNotifier } from './services/googleScriptService.js'
import { createReceiptCoordinator } from './services/receiptCoordinator.js'
import {
  buildCorsMiddleware,
  buildEnquiryRateLimiter,
  buildPaymentRateLimiter,
  buildSecurityHeadersMiddleware,
  buildWebhookRateLimiter,
  noStoreCacheMiddleware,
} from './middleware/security.js'
import { createPaymentRouter } from './routes/paymentRoutes.js'
import { createEnquiryRouter } from './routes/enquiryRoutes.js'
import { createAdminRouter } from './routes/adminRoutes.js'

/**
 * Builds the Express application with injectable dependencies for deterministic testing.
 */
export function createApp({
  config = loadConfig(),
  bookingStore = createBookingStore({ persistPath: config.bookingStorePath }),
  razorpayClient = createRazorpayClient({
    keyId: config.razorpayKeyId,
    keySecret: config.razorpayKeySecret,
  }),
  googleScriptNotifier = createGoogleScriptNotifier({
    scriptUrl: config.googleScriptUrl,
    sharedSecret: config.googleScriptSecret,
    recipientEmail: config.enquiryRecipientEmail,
  }),
  receiptCoordinator = createReceiptCoordinator({
    bookingStore,
    googleScriptNotifier,
  }),
  paymentRateLimiter = buildPaymentRateLimiter(),
  webhookRateLimiter = buildWebhookRateLimiter(),
  enquiryRateLimiter = buildEnquiryRateLimiter(),
  trustProxy = Boolean(process.env.VERCEL),
} = {}) {
  const app = express()

  if (trustProxy) {
    app.set('trust proxy', 1)
  }

  app.disable('x-powered-by')
  app.use(buildSecurityHeadersMiddleware())
  app.use(buildCorsMiddleware(config.frontendOrigin))
  app.use('/api', noStoreCacheMiddleware)

  // Raw JSON buffer required strictly for Razorpay Webhook HMAC verification before JSON parsing
  app.use('/api/razorpay-webhook', express.raw({ type: 'application/json', limit: '256kb' }))
  app.use(express.json({ limit: '32kb' }))

  app.use(
    '/api',
    createPaymentRouter({
      config,
      razorpayClient,
      bookingStore,
      paymentRateLimiter,
      webhookRateLimiter,
      googleScriptNotifier,
      receiptCoordinator,
    })
  )

  app.use(
    '/api',
    createEnquiryRouter({
      googleScriptNotifier,
      enquiryRateLimiter,
    })
  )

  app.use(
    '/api',
    createAdminRouter({
      config,
      bookingStore,
      receiptCoordinator,
      paymentRateLimiter,
    })
  )

  // Handle malformed JSON bodies or CORS rejections without exposing stack traces
  app.use((err, _req, res, _next) => {
    if (err?.message === 'Origin not allowed by CORS policy.') {
      return res.status(403).json({ error: 'Cross-origin request denied.' })
    }
    if (err?.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Malformed JSON body.' })
    }
    return res.status(500).json({ error: 'Unexpected payment server error.' })
  })

  return { app, config, bookingStore }
}
