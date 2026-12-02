import test from 'node:test'
import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import { createApp } from '../server/app.js'
import { loadConfig } from '../server/config/env.js'
import { createBookingStore } from '../server/services/bookingStore.js'
import {
  buildEnquiryRateLimiter,
  buildPaymentRateLimiter,
  buildWebhookRateLimiter,
} from '../server/middleware/security.js'
import {
  createGoogleScriptNotifier,
  isValidGoogleScriptUrl,
  redactSensitiveFields,
} from '../server/services/googleScriptService.js'

const VALID_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbTestDeploymentId1234567890/exec'
const TEST_KEY_ID = 'rzp_test_ephemeral_key_123'
const TEST_KEY_SECRET = crypto.randomBytes(24).toString('hex')
const TEST_WEBHOOK_SECRET = crypto.randomBytes(24).toString('hex')
const TEST_SCRIPT_SECRET = crypto.randomBytes(24).toString('hex')

function signPayment({ orderId, paymentId, keySecret = TEST_KEY_SECRET }) {
  return crypto
    .createHmac('sha256', keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex')
}

async function startEnquiryTestServer({
  scriptUrl = VALID_SCRIPT_URL,
  fetchImpl = null,
  rateLimitMax = 200,
} = {}) {
  const sentRequests = []
  const defaultFetch = async (url, init) => {
    sentRequests.push({
      url,
      method: init?.method,
      body: JSON.parse(init?.body || '{}'),
    })
    return new Response(JSON.stringify({ result: 'success', status: 'ok' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  let orderCounter = 0
  const fakeRazorpay = {
    orders: {
      async create(params) {
        orderCounter += 1
        return {
          id: `order_EnqTest${orderCounter}`,
          amount: params.amount,
          currency: params.currency,
          receipt: params.receipt,
          status: 'created',
        }
      },
    },
    payments: {
      async fetch(paymentId) {
        return {
          id: paymentId,
          order_id: `order_EnqTest${orderCounter}`,
          amount: 9900,
          currency: 'INR',
          status: 'captured',
        }
      },
    },
  }

  const config = loadConfig({
    razorpayKeyId: TEST_KEY_ID,
    razorpayKeySecret: TEST_KEY_SECRET,
    razorpayWebhookSecret: TEST_WEBHOOK_SECRET,
    googleScriptUrl: scriptUrl,
    googleScriptSecret: TEST_SCRIPT_SECRET,
    bookingStorePath: null,
    enquiryRecipientEmail: 'rwcpl.finance@gmail.com',
    frontendOrigin: 'http://localhost:5173',
  })

  const bookingStore = createBookingStore()
  const googleScriptNotifier = createGoogleScriptNotifier({
    scriptUrl: config.googleScriptUrl,
    sharedSecret: config.googleScriptSecret,
    recipientEmail: config.enquiryRecipientEmail,
    fetchImpl: fetchImpl || defaultFetch,
  })

  const { app } = createApp({
    config,
    bookingStore,
    razorpayClient: fakeRazorpay,
    googleScriptNotifier,
    paymentRateLimiter: buildPaymentRateLimiter({ windowMs: 60_000, max: rateLimitMax }),
    webhookRateLimiter: buildWebhookRateLimiter({ windowMs: 60_000, max: rateLimitMax }),
    enquiryRateLimiter: buildEnquiryRateLimiter({ windowMs: 60_000, max: rateLimitMax }),
  })

  const server = await new Promise((resolve) => {
    const srv = app.listen(0, '127.0.0.1', () => resolve(srv))
  })
  const address = server.address()

  return {
    baseUrl: `http://127.0.0.1:${address.port}`,
    sentRequests,
    bookingStore,
    close: () => new Promise((resolve) => server.close(resolve)),
  }
}

test('validates Google Apps Script URLs strictly and redacts sensitive fields', () => {
  assert.equal(isValidGoogleScriptUrl(VALID_SCRIPT_URL), true)
  assert.equal(isValidGoogleScriptUrl('https://evil.example.com/macros/s/abc/exec'), false)
  assert.equal(isValidGoogleScriptUrl('http://script.google.com/macros/s/abcdefghij123/exec'), false)
  assert.equal(isValidGoogleScriptUrl(''), false)

  const safe = redactSensitiveFields({
    name: 'Rishabh',
    razorpay_signature: 'deadbeef',
    razorpaySignature: 'deadbeef',
    keySecret: 'secret123',
    webhookSecret: 'hook123',
    token: 'tok',
    cityDistrict: 'Ranchi',
  })
  assert.deepEqual(safe, { name: 'Rishabh', cityDistrict: 'Ranchi' })
})

test('delivers Contact Us form details cleanly to Google Apps Script for rwcpl.finance@gmail.com', async () => {
  const ctx = await startEnquiryTestServer()
  try {
    const res = await fetch(`${ctx.baseUrl}/api/enquiry`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        formType: 'contact',
        name: 'Aarav\r\nVerma <script>',
        phone: '+91 9876543210',
        email: 'AARAV@EXAMPLE.COM',
        subject: 'Highway Project Query',
        message: 'We would like to discuss a tender collaboration in Jharkhand.',
        website: '',
        formLoadedAt: Date.now() - 5000,
      }),
    })

    assert.equal(res.status, 200)
    const json = await res.json()
    assert.equal(json.delivered, true)
    assert.equal(json.formName, 'Contact Us')
    assert.ok(json.submissionDate)

    assert.equal(ctx.sentRequests.length, 1)
    const sent = ctx.sentRequests[0].body
    assert.equal(sent.Form, 'Contact Us')
    assert.equal(sent.Name, 'Aarav Verma script')
    assert.equal(sent['Payment Status'], 'Enquiry Only (No Payment)')
    assert.equal(sent.Email, 'aarav@example.com')
    assert.equal(sent['Mobile / Phone'], '+91 9876543210')
    assert.ok(sent.Date)
  } finally {
    await ctx.close()
  }
})

test('delivers Get a Quote form details cleanly and validates service area allowlist', async () => {
  const ctx = await startEnquiryTestServer()
  try {
    const badRes = await fetch(`${ctx.baseUrl}/api/enquiry`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        formType: 'quote',
        name: 'Priya Singh',
        phone: '9876543210',
        email: 'priya@example.com',
        projectType: 'Unknown Service',
        description: 'Need road construction cost estimation for 4km stretch.',
        formLoadedAt: Date.now() - 5000,
      }),
    })
    assert.equal(badRes.status, 400)

    const okRes = await fetch(`${ctx.baseUrl}/api/enquiry`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        formType: 'quote',
        name: 'Priya Singh',
        organisation: 'ABC Infra',
        phone: '9876543210',
        email: 'priya@example.com',
        projectType: 'Road Construction',
        location: 'Ranchi, Jharkhand',
        description: 'Need road construction cost estimation for a 4km stretch.',
        formLoadedAt: Date.now() - 5000,
      }),
    })
    assert.equal(okRes.status, 200)
    const okJson = await okRes.json()
    assert.equal(okJson.delivered, true)
    assert.equal(okJson.formName, 'Get a Quote')
    assert.equal(ctx.sentRequests[0].body.Form, 'Get a Quote')
    assert.equal(ctx.sentRequests[0].body['Service Area'], 'Road Construction')
    assert.equal(ctx.sentRequests[0].body.Organisation, 'ABC Infra')
    assert.equal(ctx.sentRequests[0].body['Payment Status'], 'Enquiry Only (No Payment)')
  } finally {
    await ctx.close()
  }
})

test('keeps NIRMAAN GURUKUL enquiry notifications separate from Razorpay payment proof', async () => {
  const ctx = await startEnquiryTestServer()
  try {
    // 1. Direct enquiry endpoint must ignore any spoofed Paid status
    const enqRes = await fetch(`${ctx.baseUrl}/api/enquiry`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        formType: 'nirmaan-gurukul',
        fullName: 'Vikram Das',
        mobile: '9876543210',
        email: 'vikram@example.com',
        cityDistrict: 'Dhanbad',
        learningInterest: 'Tender bidding procedures',
        paymentStatus: 'Paid',
        formLoadedAt: Date.now() - 5000,
      }),
    })
    assert.equal(enqRes.status, 200)
    assert.equal(
      ctx.sentRequests[0].body['Payment Status'],
      'Enquiry Only (Payment Not Verified)'
    )

    // 2. Razorpay verify-payment triggers paid notification ONLY after signature verification
    const orderRes = await fetch(`${ctx.baseUrl}/api/create-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Vikram Das',
        mobile: '9876543210',
        email: 'vikram@example.com',
        cityDistrict: 'Dhanbad',
      }),
    })
    const created = await orderRes.json()

    // Bad signature must NOT trigger Apps Script notification
    const badVerify = await fetch(`${ctx.baseUrl}/api/verify-payment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bookingReference: created.bookingReference,
        razorpay_order_id: created.orderId,
        razorpay_payment_id: 'pay_BadSig1',
        razorpay_signature: 'a'.repeat(64),
      }),
    })
    assert.equal(badVerify.status, 400)
    assert.equal(ctx.sentRequests.length, 1)

    // Valid signature verifies booking Paid and sends booking notification without secret signature
    const paymentId = 'pay_Verified99'
    const goodSig = signPayment({ orderId: created.orderId, paymentId })
    const goodVerify = await fetch(`${ctx.baseUrl}/api/verify-payment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bookingReference: created.bookingReference,
        razorpay_order_id: created.orderId,
        razorpay_payment_id: paymentId,
        razorpay_signature: goodSig,
      }),
    })
    assert.equal(goodVerify.status, 200)
    const verifyJson = await goodVerify.json()
    assert.equal(verifyJson.verified, true)
    assert.equal(verifyJson.paymentStatus, 'Paid')
    assert.equal(verifyJson.emailNotification.delivered, true)

    assert.equal(ctx.sentRequests.length, 3)
    const paidPayload = ctx.sentRequests[1].body
    assert.equal(paidPayload.action, 'payment_receipt')
    assert.equal(paidPayload.recipientEmail, 'vikram@example.com')
    assert.equal(paidPayload.subject, 'Your NIRMAAN GURUKUL Payment Receipt – ₹99')
    assert.equal(paidPayload.bookingReference, created.bookingReference)
    assert.match(paidPayload.receiptNumber, /^NG-\d{4}-000001$/)
    assert.ok(Buffer.from(paidPayload.pdfBase64, 'base64').toString('ascii', 0, 5) === '%PDF-')
    assert.equal(paidPayload.razorpay_signature, undefined)

    const adminSummaryPayload = ctx.sentRequests[2].body
    assert.equal(adminSummaryPayload.Form, 'NIRMAAN GURUKUL Session Booking (₹99 Paid)')
    assert.equal(adminSummaryPayload.Name, 'Vikram Das')
    assert.equal(adminSummaryPayload['Payment Status'], 'PAID (₹99.00 INR)')
    assert.equal(adminSummaryPayload['Receipt Number'], paidPayload.receiptNumber)
  } finally {
    await ctx.close()
  }
})

test('does not fake delivery when Google Apps Script fails or returns HTML error page', async () => {
  const htmlErrorServer = await startEnquiryTestServer({
    fetchImpl: async () =>
      new Response('<!DOCTYPE html><html><body>Sign in required</body></html>', {
        status: 200,
        headers: { 'Content-Type': 'text/html' },
      }),
  })
  try {
    const res = await fetch(`${htmlErrorServer.baseUrl}/api/enquiry`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        formType: 'contact',
        name: 'Neha Verma',
        email: 'neha@example.com',
        subject: 'Site Visit',
        message: 'Checking error handling when HTML page is returned.',
      }),
    })
    assert.equal(res.status, 502)
    const json = await res.json()
    assert.equal(json.delivered, false)
  } finally {
    await htmlErrorServer.close()
  }

  const unconfiguredServer = await startEnquiryTestServer({ scriptUrl: '' })
  try {
    const res = await fetch(`${unconfiguredServer.baseUrl}/api/enquiry`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        formType: 'contact',
        name: 'Neha Verma',
        email: 'neha@example.com',
        subject: 'Site Visit',
        message: 'Checking unconfigured script failure handling.',
      }),
    })
    assert.equal(res.status, 503)
    const json = await res.json()
    assert.equal(json.delivered, false)
  } finally {
    await unconfiguredServer.close()
  }
})

test('blocks honeypot bots, rapid submissions, link spam, and enforces rate limiting', async () => {
  const ctx = await startEnquiryTestServer({ rateLimitMax: 3 })
  try {
    const honeypotRes = await fetch(`${ctx.baseUrl}/api/enquiry`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        formType: 'contact',
        name: 'Bot User',
        email: 'bot@example.com',
        subject: 'Promo',
        message: 'Buying links on your website right now.',
        website: 'http://spam.example.com',
      }),
    })
    assert.equal(honeypotRes.status, 400)

    const fastBotRes = await fetch(`${ctx.baseUrl}/api/enquiry`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        formType: 'contact',
        name: 'Fast Bot',
        email: 'fast@example.com',
        subject: 'Promo',
        message: 'Submitted too fast without human interaction.',
        formLoadedAt: Date.now() - 100,
      }),
    })
    assert.equal(fastBotRes.status, 400)

    const linkSpamRes = await fetch(`${ctx.baseUrl}/api/enquiry`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        formType: 'contact',
        name: 'Link Spam',
        email: 'spam@example.com',
        subject: 'SEO',
        message: 'https://a.com https://b.com https://c.com https://d.com',
      }),
    })
    assert.equal(linkSpamRes.status, 400)

    const rateLimitedRes = await fetch(`${ctx.baseUrl}/api/enquiry`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        formType: 'contact',
        name: 'Real User',
        email: 'real@example.com',
        subject: 'Legit Enquiry',
        message: 'Fourth request should hit rate limit cleanly.',
      }),
    })
    assert.equal(rateLimitedRes.status, 429)
    assert.equal(ctx.sentRequests.length, 0)
  } finally {
    await ctx.close()
  }
})
