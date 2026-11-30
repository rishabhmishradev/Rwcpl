import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'

/**
 * Configures strict HTTP security headers cleanly across all payment API endpoints.
 */
export function buildSecurityHeadersMiddleware() {
  return helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", 'https://checkout.razorpay.com'],
        frameSrc: ["'self'", 'https://api.razorpay.com', 'https://checkout.razorpay.com'],
        connectSrc: ["'self'", 'https://api.razorpay.com', 'https://lumberjack.razorpay.com'],
        objectSrc: ["'none'"],
        frameAncestors: ["'self'"],
      },
    },
    frameguard: { action: 'deny' },
    noSniff: true,
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  })
}

/**
 * Prevents caching of payment statuses, order IDs, and personal enquiry details.
 */
export function noStoreCacheMiddleware(_req, res, next) {
  res.setHeader('Cache-Control', 'no-store')
  next()
}

/**
 * Strict CORS allow-list scoped solely to allowed origin and GET/POST/OPTIONS methods.
 */
export function buildCorsMiddleware(frontendOrigin) {
  const allowedOrigins = String(frontendOrigin || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)

  return cors({
    origin(origin, callback) {
      // Allow same-origin requests and server-to-server calls (e.g. webhooks / curl / Vite proxy)
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true)
        return
      }
      callback(new Error('Origin not allowed by CORS policy.'))
    },
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'X-Razorpay-Signature', 'X-Razorpay-Event-Id'],
    credentials: false,
  })
}

export function buildPaymentRateLimiter({ windowMs = 15 * 60 * 1000, max = 30 } = {}) {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: 'Too many payment requests from this IP. Please try again later.',
    },
  })
}

export function buildWebhookRateLimiter({ windowMs = 5 * 60 * 1000, max = 120 } = {}) {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: 'Too many webhook requests.',
    },
  })
}
