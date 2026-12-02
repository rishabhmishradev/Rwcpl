import test from 'node:test'
import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import { createApp } from '../server/app.js'
import { loadConfig } from '../server/config/env.js'
import { createBookingStore } from '../server/services/bookingStore.js'
import { buildPaymentRateLimiter, buildWebhookRateLimiter } from '../server/middleware/security.js'
import { normalizeVercelApiUrl } from '../api/index.js'

const TEST_KEY_ID = 'rzp_test_ephemeral_key_123'
const TEST_KEY_SECRET = crypto.randomBytes(24).toString('hex')
const TEST_WEBHOOK_SECRET = crypto.randomBytes(24).toString('hex')

function signPayment({ orderId, paymentId, keySecret = TEST_KEY_SECRET }) {
  return crypto
    .createHmac('sha256', keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex')
}

function signWebhook({ rawBody, webhookSecret = TEST_WEBHOOK_SECRET }) {
  return crypto
    .createHmac('sha256', webhookSecret)
    .update(rawBody)
    .digest('hex')
}

async function startTestServer({
  fetchOrderOverride = null,
  fetchPaymentOverride = null,
  withKeys = true,
  rateLimitMax = 200,
  trustProxy = false,
} = {}) {
  let orderCounter = 0

  const fakeRazorpay = withKeys
    ? {
        orders: {
          async create(params) {
            orderCounter += 1
            return {
              id: `order_TestOrder${orderCounter}`,
              amount: params.amount,
              currency: params.currency,
              receipt: params.receipt,
              status: 'created',
            }
          },
          ...(fetchOrderOverride
            ? {
                async fetch(orderId) {
                  return fetchOrderOverride(orderId)
                },
              }
            : {}),
        },
        payments: {
          async fetch(paymentId) {
            if (fetchPaymentOverride) {
              return fetchPaymentOverride(paymentId)
            }
            return {
              id: paymentId,
              order_id: `order_TestOrder${orderCounter}`,
              amount: 9900,
              currency: 'INR',
              status: 'captured',
            }
          },
        },
      }
    : null

  const config = loadConfig({
    razorpayKeyId: withKeys ? TEST_KEY_ID : '',
    razorpayKeySecret: withKeys ? TEST_KEY_SECRET : '',
    razorpayWebhookSecret: withKeys ? TEST_WEBHOOK_SECRET : '',
    googleScriptUrl: '',
    googleScriptSecret: '',
    bookingStorePath: null,
    frontendOrigin: 'http://localhost:5173',
  })

  const bookingStore = createBookingStore()
  const { app } = createApp({
    config,
    bookingStore,
    razorpayClient: fakeRazorpay,
    paymentRateLimiter: buildPaymentRateLimiter({ windowMs: 60_000, max: rateLimitMax }),
    webhookRateLimiter: buildWebhookRateLimiter({ windowMs: 60_000, max: rateLimitMax }),
    trustProxy,
  })

  const server = await new Promise((resolve) => {
    const srv = app.listen(0, '127.0.0.1', () => resolve(srv))
  })
  const address = server.address()
  const baseUrl = `http://127.0.0.1:${address.port}`

  return {
    baseUrl,
    bookingStore,
    close: () => new Promise((resolve) => server.close(resolve)),
  }
}

const VALID_LEARNER = {
  fullName: 'Amit Kumar',
  mobile: '9876543210',
  email: 'amit@example.com',
  cityDistrict: 'Ranchi',
  learningInterest: 'Understanding government tenders',
  preferredTiming: 'Evening',
}

test('creates ₹99 INR order on server and stores Pending booking', async () => {
  const ctx = await startTestServer()
  try {
    const res = await fetch(`${ctx.baseUrl}/api/create-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(VALID_LEARNER),
    })

    assert.equal(res.status, 201)
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff')
    assert.equal(res.headers.get('x-frame-options'), 'DENY')
    assert.equal(res.headers.get('cache-control'), 'no-store')

    const body = await res.json()
    assert.match(body.bookingReference, /^NG-\d{8}-[A-F0-9]{6}$/)
    assert.equal(body.orderId, 'order_TestOrder1')
    assert.equal(body.amount, 9900)
    assert.equal(body.amountInr, 99)
    assert.equal(body.currency, 'INR')
    assert.equal(body.keyId, TEST_KEY_ID)
    assert.equal(body.paymentStatus, 'Pending')

    const saved = ctx.bookingStore.getBookingByReference(body.bookingReference)
    assert.equal(saved.paymentStatus, 'Pending')
    assert.equal(saved.amount, 9900)
    assert.equal(saved.currency, 'INR')
  } finally {
    await ctx.close()
  }
})

test('rejects tampered frontend amount or invalid learner inputs on create-order', async () => {
  const ctx = await startTestServer()
  try {
    const tamperedRes = await fetch(`${ctx.baseUrl}/api/create-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...VALID_LEARNER, amount: 100 }),
    })
    assert.equal(tamperedRes.status, 400)

    const invalidEmailRes = await fetch(`${ctx.baseUrl}/api/create-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...VALID_LEARNER, email: 'not-an-email' }),
    })
    assert.equal(invalidEmailRes.status, 400)
  } finally {
    await ctx.close()
  }
})

test('verifies valid HMAC-SHA256 payment signature and marks booking Paid', async () => {
  const ctx = await startTestServer()
  try {
    const createRes = await fetch(`${ctx.baseUrl}/api/create-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(VALID_LEARNER),
    })
    const created = await createRes.json()

    const paymentId = 'pay_ValidTestPayment01'
    const signature = signPayment({
      orderId: created.orderId,
      paymentId,
    })

    const verifyRes = await fetch(`${ctx.baseUrl}/api/verify-payment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bookingReference: created.bookingReference,
        razorpay_order_id: created.orderId,
        razorpay_payment_id: paymentId,
        razorpay_signature: signature,
      }),
    })

    assert.equal(verifyRes.status, 200)
    const verified = await verifyRes.json()
    assert.equal(verified.verified, true)
    assert.equal(verified.paymentStatus, 'Paid')
    assert.equal(verified.paymentId, paymentId)
    assert.equal(verified.amount, 9900)

    const saved = ctx.bookingStore.getBookingByReference(created.bookingReference)
    assert.equal(saved.paymentStatus, 'Paid')
    assert.equal(saved.razorpayPaymentId, paymentId)
  } finally {
    await ctx.close()
  }
})

test('rejects invalid signatures, missing fields, unknown orders, and mismatched amounts cleanly', async () => {
  const ctx = await startTestServer()
  try {
    const createRes = await fetch(`${ctx.baseUrl}/api/create-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(VALID_LEARNER),
    })
    const created = await createRes.json()

    // 1. Missing fields
    const missingRes = await fetch(`${ctx.baseUrl}/api/verify-payment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bookingReference: created.bookingReference }),
    })
    assert.equal(missingRes.status, 400)

    // 2. Invalid signature (same length hex, tampered first char)
    const realSig = signPayment({
      orderId: created.orderId,
      paymentId: 'pay_FakeAttempt99',
    })
    const badSig = (realSig[0] === 'a' ? 'b' : 'a') + realSig.slice(1)

    const invalidSigRes = await fetch(`${ctx.baseUrl}/api/verify-payment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bookingReference: created.bookingReference,
        razorpay_order_id: created.orderId,
        razorpay_payment_id: 'pay_FakeAttempt99',
        razorpay_signature: badSig,
      }),
    })
    assert.equal(invalidSigRes.status, 400)
    assert.equal(ctx.bookingStore.getBookingByReference(created.bookingReference).paymentStatus, 'Pending')

    // 3. Unknown / mismatched order ID
    const mismatchedOrderSig = signPayment({
      orderId: 'order_ForeignOrder999',
      paymentId: 'pay_Foreign01',
    })
    const mismatchRes = await fetch(`${ctx.baseUrl}/api/verify-payment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bookingReference: created.bookingReference,
        razorpay_order_id: 'order_ForeignOrder999',
        razorpay_payment_id: 'pay_Foreign01',
        razorpay_signature: mismatchedOrderSig,
      }),
    })
    assert.equal(mismatchRes.status, 400)
    assert.equal(ctx.bookingStore.getBookingByReference(created.bookingReference).paymentStatus, 'Pending')
  } finally {
    await ctx.close()
  }
})

test('rejects verification when gateway reports wrong payment amount', async () => {
  const ctx = await startTestServer({
    fetchPaymentOverride: async (paymentId) => ({
      id: paymentId,
      order_id: 'order_TestOrder1',
      amount: 100, // mismatched amount
      currency: 'INR',
      status: 'captured',
    }),
  })

  try {
    const createRes = await fetch(`${ctx.baseUrl}/api/create-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(VALID_LEARNER),
    })
    const created = await createRes.json()
    const paymentId = 'pay_WrongAmount1'
    const signature = signPayment({ orderId: created.orderId, paymentId })

    const verifyRes = await fetch(`${ctx.baseUrl}/api/verify-payment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bookingReference: created.bookingReference,
        razorpay_order_id: created.orderId,
        razorpay_payment_id: paymentId,
        razorpay_signature: signature,
      }),
    })

    assert.equal(verifyRes.status, 400)
    assert.equal(ctx.bookingStore.getBookingByReference(created.bookingReference).paymentStatus, 'Pending')
  } finally {
    await ctx.close()
  }
})

test('tracks payment failure cleanly and prevents downgrading a Paid booking', async () => {
  const ctx = await startTestServer()
  try {
    const createRes = await fetch(`${ctx.baseUrl}/api/create-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(VALID_LEARNER),
    })
    const created = await createRes.json()

    const failRes = await fetch(`${ctx.baseUrl}/api/mark-payment-failed`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bookingReference: created.bookingReference,
        razorpayOrderId: created.orderId,
        reason: 'Bank declined card',
      }),
    })
    assert.equal(failRes.status, 200)
    assert.equal(ctx.bookingStore.getBookingByReference(created.bookingReference).paymentStatus, 'Failed')

    // Now verify a successful retry updates it to Paid, and subsequent mark-failed cannot downgrade it
    const paymentId = 'pay_RetrySuccess01'
    const signature = signPayment({ orderId: created.orderId, paymentId })
    const verifyRes = await fetch(`${ctx.baseUrl}/api/verify-payment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bookingReference: created.bookingReference,
        razorpay_order_id: created.orderId,
        razorpay_payment_id: paymentId,
        razorpay_signature: signature,
      }),
    })
    assert.equal(verifyRes.status, 200)

    await fetch(`${ctx.baseUrl}/api/mark-payment-failed`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bookingReference: created.bookingReference,
        razorpayOrderId: created.orderId,
        reason: 'Late duplicate fail notification',
      }),
    })
    assert.equal(ctx.bookingStore.getBookingByReference(created.bookingReference).paymentStatus, 'Paid')
  } finally {
    await ctx.close()
  }
})

test('verifies Razorpay webhook HMAC-SHA256 signatures and handles duplicate deliveries idempotently', async () => {
  const ctx = await startTestServer()
  try {
    const createRes = await fetch(`${ctx.baseUrl}/api/create-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(VALID_LEARNER),
    })
    const created = await createRes.json()

    const webhookPayload = JSON.stringify({
      event: 'payment.captured',
      payload: {
        payment: {
          entity: {
            id: 'pay_WebhookCaptured01',
            order_id: created.orderId,
            amount: 9900,
            currency: 'INR',
          },
        },
      },
    })

    // 1. Invalid webhook signature rejected
    const badWebhookRes = await fetch(`${ctx.baseUrl}/api/razorpay-webhook`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Razorpay-Signature': 'deadbeef'.repeat(8),
        'X-Razorpay-Event-Id': 'evt_1',
      },
      body: webhookPayload,
    })
    assert.equal(badWebhookRes.status, 400)
    assert.equal(ctx.bookingStore.getBookingByReference(created.bookingReference).paymentStatus, 'Pending')

    // 2. Valid webhook signature marks booking Paid
    const goodSig = signWebhook({ rawBody: webhookPayload })
    const validWebhookRes = await fetch(`${ctx.baseUrl}/api/razorpay-webhook`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Razorpay-Signature': goodSig,
        'X-Razorpay-Event-Id': 'evt_1',
      },
      body: webhookPayload,
    })
    assert.equal(validWebhookRes.status, 200)
    const firstJson = await validWebhookRes.json()
    assert.equal(firstJson.duplicate, false)
    assert.equal(ctx.bookingStore.getBookingByReference(created.bookingReference).paymentStatus, 'Paid')

    // 3. Duplicate webhook event handled idempotently
    const dupRes = await fetch(`${ctx.baseUrl}/api/razorpay-webhook`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Razorpay-Signature': goodSig,
        'X-Razorpay-Event-Id': 'evt_1',
      },
      body: webhookPayload,
    })
    assert.equal(dupRes.status, 200)
    const dupJson = await dupRes.json()
    assert.equal(dupJson.duplicate, true)
  } finally {
    await ctx.close()
  }
})

test('fails closed with 503 when Razorpay keys are missing and rejects untrusted CORS origins', async () => {
  const ctx = await startTestServer({ withKeys: false })
  try {
    const unconfiguredRes = await fetch(`${ctx.baseUrl}/api/create-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(VALID_LEARNER),
    })
    assert.equal(unconfiguredRes.status, 503)

    const evilOriginRes = await fetch(`${ctx.baseUrl}/api/health`, {
      headers: { Origin: 'https://evil.example.com' },
    })
    assert.equal(evilOriginRes.status, 403)
  } finally {
    await ctx.close()
  }
})

test('enforces rate limiting on payment endpoints', async () => {
  const ctx = await startTestServer({ rateLimitMax: 2 })
  try {
    const r1 = await fetch(`${ctx.baseUrl}/api/booking/UNKNOWN1`)
    assert.equal(r1.status, 404)
    const r2 = await fetch(`${ctx.baseUrl}/api/booking/UNKNOWN2`)
    assert.equal(r2.status, 404)
    const r3 = await fetch(`${ctx.baseUrl}/api/booking/UNKNOWN3`)
    assert.equal(r3.status, 429)
  } finally {
    await ctx.close()
  }
})

test('verifies payment across serverless cold starts using Razorpay Orders API receipt fallback', async () => {
  const coldBookingRef = 'NG-20261130-COLD01'
  const coldOrderId = 'order_ColdStart99'
  const coldPaymentId = 'pay_ColdStart99'

  const ctx = await startTestServer({
    fetchOrderOverride: async (orderId) => ({
      id: orderId,
      receipt: coldBookingRef,
      amount: 9900,
      currency: 'INR',
      status: 'paid',
    }),
    fetchPaymentOverride: async (paymentId) => ({
      id: paymentId,
      order_id: coldOrderId,
      amount: 9900,
      currency: 'INR',
      status: 'captured',
    }),
  })

  try {
    const signature = signPayment({ orderId: coldOrderId, paymentId: coldPaymentId })
    const verifyRes = await fetch(`${ctx.baseUrl}/api/verify-payment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bookingReference: coldBookingRef,
        razorpay_order_id: coldOrderId,
        razorpay_payment_id: coldPaymentId,
        razorpay_signature: signature,
      }),
    })

    assert.equal(verifyRes.status, 200)
    const json = await verifyRes.json()
    assert.equal(json.verified, true)
    assert.equal(json.paymentStatus, 'Paid')
    assert.equal(json.bookingReference, coldBookingRef)
    assert.equal(json.amountInr, 99)
  } finally {
    await ctx.close()
  }
})

test('rejects cold-start verification when Razorpay Orders API receipt mismatches bookingReference', async () => {
  const ctx = await startTestServer({
    fetchOrderOverride: async (orderId) => ({
      id: orderId,
      receipt: 'NG-OTHER-BOOKING',
      amount: 9900,
      currency: 'INR',
    }),
  })

  try {
    const signature = signPayment({ orderId: 'order_Other1', paymentId: 'pay_Other1' })
    const verifyRes = await fetch(`${ctx.baseUrl}/api/verify-payment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bookingReference: 'NG-TAMPERED-REF',
        razorpay_order_id: 'order_Other1',
        razorpay_payment_id: 'pay_Other1',
        razorpay_signature: signature,
      }),
    })

    assert.equal(verifyRes.status, 400)
  } finally {
    await ctx.close()
  }
})

test('normalizes Vercel rewrite URLs and allows same-host origins behind proxy', async () => {
  assert.equal(normalizeVercelApiUrl('/api/index.js?__path=create-order'), '/api/create-order')
  assert.equal(normalizeVercelApiUrl('/api/index.js?__path=booking/NG-1&mode=test'), '/api/booking/NG-1?mode=test')
  assert.equal(normalizeVercelApiUrl('/api/create-order?__path=create-order'), '/api/create-order')
  assert.equal(normalizeVercelApiUrl('/api/health'), '/api/health')

  const ctx = await startTestServer({ trustProxy: true })
  try {
    const sameHostRes = await fetch(`${ctx.baseUrl}/api/health`, {
      headers: {
        Origin: 'https://www.rwcpl.in',
        'X-Forwarded-Host': 'www.rwcpl.in',
      },
    })
    assert.equal(sameHostRes.status, 200)
  } finally {
    await ctx.close()
  }
})
