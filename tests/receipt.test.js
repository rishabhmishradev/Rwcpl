import test from 'node:test'
import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { PDFDocument } from 'pdf-lib'
import { createApp } from '../server/app.js'
import { loadConfig } from '../server/config/env.js'
import { createBookingStore } from '../server/services/bookingStore.js'
import { generatePaymentReceiptPdf } from '../server/services/receiptPdfService.js'
import { createGoogleScriptNotifier } from '../server/services/googleScriptService.js'
import {
  buildEnquiryRateLimiter,
  buildPaymentRateLimiter,
  buildWebhookRateLimiter,
} from '../server/middleware/security.js'

const TEST_KEY_ID = 'rzp_test_receipt_key_001'
const TEST_KEY_SECRET = crypto.randomBytes(24).toString('hex')
const TEST_WEBHOOK_SECRET = crypto.randomBytes(24).toString('hex')
const TEST_SCRIPT_SECRET = crypto.randomBytes(24).toString('hex')
const TEST_ADMIN_KEY = crypto.randomBytes(24).toString('hex')
const VALID_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbReceiptTestScript0001/exec'

function signPayment({ orderId, paymentId, keySecret = TEST_KEY_SECRET }) {
  return crypto.createHmac('sha256', keySecret).update(`${orderId}|${paymentId}`).digest('hex')
}

function signWebhook({ rawBody, webhookSecret = TEST_WEBHOOK_SECRET }) {
  return crypto.createHmac('sha256', webhookSecret).update(rawBody).digest('hex')
}

async function startReceiptTestServer({
  scriptUrl = VALID_SCRIPT_URL,
  scriptSecret = TEST_SCRIPT_SECRET,
  adminApiKey = TEST_ADMIN_KEY,
  persistPath = null,
  customFetch = null,
} = {}) {
  const emailRequests = []
  let failEmailNext = false

  const fetchImpl =
    customFetch ||
    (async (_url, init) => {
      const parsed = JSON.parse(init?.body || '{}')
      emailRequests.push(parsed)
      if (failEmailNext) {
        return new Response(JSON.stringify({ ok: false, error: 'Simulated MailApp quota error' }), {
          status: 500,
          headers: { 'Content-Type': 'application/json' },
        })
      }
      return new Response(JSON.stringify({ ok: true, result: 'success' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    })

  let orderCounter = 0
  const orderMap = new Map()
  const paymentMap = new Map()

  const fakeRazorpay = {
    orders: {
      async create(params) {
        orderCounter += 1
        const order = {
          id: `order_ReceiptOrder${orderCounter}`,
          amount: params.amount,
          currency: params.currency,
          receipt: params.receipt,
          notes: params.notes,
          status: 'created',
        }
        orderMap.set(order.id, order)
        return order
      },
      async fetch(orderId) {
        return orderMap.get(orderId) || null
      },
    },
    payments: {
      async fetch(paymentId) {
        const mapped = paymentMap.get(paymentId)
        if (mapped) return mapped
        return {
          id: paymentId,
          order_id: `order_ReceiptOrder${orderCounter}`,
          amount: 9900,
          currency: 'INR',
          status: 'captured',
          created_at: Math.floor(Date.now() / 1000),
        }
      },
    },
  }

  const config = loadConfig({
    razorpayKeyId: TEST_KEY_ID,
    razorpayKeySecret: TEST_KEY_SECRET,
    razorpayWebhookSecret: TEST_WEBHOOK_SECRET,
    googleScriptUrl: scriptUrl,
    googleScriptSecret: scriptSecret,
    adminApiKey,
    bookingStorePath: persistPath,
    frontendOrigin: 'http://localhost:5173',
  })

  const bookingStore = createBookingStore({ persistPath })
  const googleScriptNotifier = createGoogleScriptNotifier({
    scriptUrl: config.googleScriptUrl,
    sharedSecret: config.googleScriptSecret,
    recipientEmail: config.enquiryRecipientEmail,
    fetchImpl,
  })

  const { app } = createApp({
    config,
    bookingStore,
    razorpayClient: fakeRazorpay,
    googleScriptNotifier,
    paymentRateLimiter: buildPaymentRateLimiter({ windowMs: 60_000, max: 500 }),
    webhookRateLimiter: buildWebhookRateLimiter({ windowMs: 60_000, max: 500 }),
    enquiryRateLimiter: buildEnquiryRateLimiter({ windowMs: 60_000, max: 500 }),
  })

  const server = await new Promise((resolve) => {
    const srv = app.listen(0, '127.0.0.1', () => resolve(srv))
  })
  const address = server.address()

  return {
    baseUrl: `http://127.0.0.1:${address.port}`,
    bookingStore,
    emailRequests,
    paymentMap,
    setFailEmail(val) {
      failEmailNext = val
    },
    close: () => new Promise((resolve) => server.close(resolve)),
  }
}

test('generates valid A4 PDF payment receipt and refuses unverified/unpaid bookings', async () => {
  await assert.rejects(
    () =>
      generatePaymentReceiptPdf({
        bookingReference: 'NG-20261201-AAA111',
        paymentStatus: 'Pending',
        receiptNumber: 'NG-2026-000001',
        razorpayOrderId: 'order_123',
        razorpayPaymentId: 'pay_123',
      }),
    /unverified or unpaid/
  )

  const pdf = await generatePaymentReceiptPdf({
    bookingReference: 'NG-20261201-AAA111',
    fullName: 'Rishabh Mishra',
    email: 'rishabh@example.com',
    mobile: '+91 9876543210',
    cityDistrict: 'Ranchi',
    receiptNumber: 'NG-2026-000001',
    razorpayOrderId: 'order_Test1234',
    razorpayPaymentId: 'pay_Test5678',
    amount: 9900,
    currency: 'INR',
    paymentStatus: 'Paid',
    paymentDate: '2026-12-01T10:30:00.000Z',
    receiptGeneratedAt: '2026-12-01T10:30:02.000Z',
  })

  assert.equal(pdf.filename, 'NIRMAAN-GURUKUL-Receipt-NG-2026-000001.pdf')
  assert.equal(pdf.buffer.toString('ascii', 0, 5), '%PDF-')

  const loaded = await PDFDocument.load(pdf.buffer)
  assert.equal(loaded.getPageCount(), 1)
  const page = loaded.getPage(0)
  const size = page.getSize()
  assert.ok(Math.abs(size.width - 595.28) < 1)
  assert.ok(Math.abs(size.height - 841.89) < 1)
  assert.equal(loaded.getTitle(), 'Payment Receipt NG-2026-000001')
  assert.equal(loaded.getAuthor(), 'RIGHT WAY COMMERCE PRIVATE LIMITED')
})

test('issues unique sequential NG-YYYY-000001 receipts, persists across reloads, and prevents duplicates across callback + webhook', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ng-receipt-'))
  const persistPath = path.join(tmpDir, 'bookings.json')
  const ctx = await startReceiptTestServer({ persistPath })

  try {
    // 1. Booking & Payment #1
    const order1Res = await fetch(`${ctx.baseUrl}/api/create-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Ananya Verma',
        mobile: '9876543210',
        email: 'ananya@example.com',
        cityDistrict: 'Ranchi',
      }),
    })
    const o1 = await order1Res.json()
    const pay1 = 'pay_Unique001'
    const sig1 = signPayment({ orderId: o1.orderId, paymentId: pay1 })

    const verify1Res = await fetch(`${ctx.baseUrl}/api/verify-payment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bookingReference: o1.bookingReference,
        razorpay_order_id: o1.orderId,
        razorpay_payment_id: pay1,
        razorpay_signature: sig1,
      }),
    })
    assert.equal(verify1Res.status, 200)
    const v1 = await verify1Res.json()
    assert.equal(v1.verified, true)
    assert.equal(v1.paymentStatus, 'Paid')
    assert.match(v1.receiptNumber, /^NG-\d{4}-000001$/)
    assert.equal(v1.receiptEmailStatus, 'Sent')
    assert.equal(v1.emailNotification.delivered, true)

    // Verify customer email contents + single readable admin notification
    const receiptEmails = ctx.emailRequests.filter((r) => r.action === 'payment_receipt')
    const adminSummaries = ctx.emailRequests.filter((r) => r.Form)
    assert.equal(receiptEmails.length, 1)
    assert.equal(adminSummaries.length, 1)
    assert.equal(adminSummaries[0].Name, 'Ananya Verma')
    assert.equal(adminSummaries[0]['Payment Status'], 'PAID (₹99.00 INR)')
    assert.equal(adminSummaries[0]['Receipt Number'], v1.receiptNumber)

    const email1 = receiptEmails[0]
    assert.equal(email1.action, 'payment_receipt')
    assert.equal(email1.sharedSecret, TEST_SCRIPT_SECRET)
    assert.equal(email1.recipientEmail, 'ananya@example.com')
    assert.equal(email1.subject, 'Your NIRMAAN GURUKUL Payment Receipt – ₹99')
    assert.match(email1.body, /Dear Ananya Verma,/)
    assert.match(email1.body, /Thank you,\nNIRMAAN GURUKUL$/)
    assert.equal(email1.pdfFilename, `NIRMAAN-GURUKUL-Receipt-${v1.receiptNumber}.pdf`)
    const decodedPdf = Buffer.from(email1.pdfBase64, 'base64')
    assert.equal(decodedPdf.toString('ascii', 0, 5), '%PDF-')

    // 2. Duplicate callback MUST NOT generate new receipt or resend emails
    const dupVerifyRes = await fetch(`${ctx.baseUrl}/api/verify-payment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bookingReference: o1.bookingReference,
        razorpay_order_id: o1.orderId,
        razorpay_payment_id: pay1,
        razorpay_signature: sig1,
      }),
    })
    assert.equal(dupVerifyRes.status, 200)
    const dupV1 = await dupVerifyRes.json()
    assert.equal(dupV1.receiptNumber, v1.receiptNumber)
    assert.equal(ctx.emailRequests.filter((r) => r.action === 'payment_receipt').length, 1)
    assert.equal(ctx.emailRequests.filter((r) => r.Form).length, 1)

    // 3. Duplicate webhook payment.captured MUST NOT mint second receipt or send second email
    const whBody = JSON.stringify({
      event: 'payment.captured',
      payload: {
        payment: {
          entity: {
            id: pay1,
            order_id: o1.orderId,
            amount: 9900,
            currency: 'INR',
          },
        },
      },
    })
    const whRes = await fetch(`${ctx.baseUrl}/api/razorpay-webhook`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-razorpay-signature': signWebhook({ rawBody: whBody }),
        'x-razorpay-event-id': 'evt_dup_receipt_1',
      },
      body: whBody,
    })
    assert.equal(whRes.status, 200)
    assert.equal(ctx.emailRequests.filter((r) => r.action === 'payment_receipt').length, 1)
    assert.equal(ctx.emailRequests.filter((r) => r.Form).length, 1)

    // 4. Customer PDF download works cleanly
    const pdfRes = await fetch(`${ctx.baseUrl}/api/receipt-pdf`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bookingReference: o1.bookingReference,
        razorpayOrderId: o1.orderId,
        razorpayPaymentId: pay1,
      }),
    })
    assert.equal(pdfRes.status, 200)
    assert.equal(pdfRes.headers.get('content-type'), 'application/pdf')
    const downloadedBuf = Buffer.from(await pdfRes.arrayBuffer())
    assert.equal(downloadedBuf.toString('ascii', 0, 5), '%PDF-')

    // 5. Persistence reload check: reloading bookingStore from disk continues numbering at -000002
    const reloadedStore = createBookingStore({ persistPath })
    const reloadedBooking = reloadedStore.getBookingByReference(o1.bookingReference)
    assert.equal(reloadedBooking.receiptNumber, v1.receiptNumber)
    assert.equal(reloadedBooking.receiptEmailStatus, 'Sent')

    const secondIssued = reloadedStore.issueVerifiedPaymentAndReceipt({
      bookingReference: 'NG-20261201-SECOND',
      razorpayOrderId: 'order_Second2',
      razorpayPaymentId: 'pay_Second2',
      customerDetails: {
        fullName: 'Second Customer',
        email: 'second@example.com',
        mobile: '9999999999',
      },
    })
    assert.match(secondIssued.booking.receiptNumber, /^NG-\d{4}-000002$/)
  } finally {
    await ctx.close()
    fs.rmSync(tmpDir, { recursive: true, force: true })
  }
})

test('preserves Paid verification when email fails, allows retry, and enforces Admin auth', async () => {
  const ctx = await startReceiptTestServer()
  try {
    ctx.setFailEmail(true)

    const orderRes = await fetch(`${ctx.baseUrl}/api/create-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Karan Mehta',
        mobile: '9123456789',
        email: 'karan@example.com',
        cityDistrict: 'Jamshedpur',
      }),
    })
    const order = await orderRes.json()
    const payId = 'pay_EmailFailThenRetry'
    const sig = signPayment({ orderId: order.orderId, paymentId: payId })

    // Verify succeeds as Paid even though email failed
    const verifyRes = await fetch(`${ctx.baseUrl}/api/verify-payment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bookingReference: order.bookingReference,
        razorpay_order_id: order.orderId,
        razorpay_payment_id: payId,
        razorpay_signature: sig,
      }),
    })
    assert.equal(verifyRes.status, 200)
    const vJson = await verifyRes.json()
    assert.equal(vJson.verified, true)
    assert.equal(vJson.paymentStatus, 'Paid')
    assert.equal(vJson.receiptEmailStatus, 'Failed')
    assert.equal(vJson.emailNotification.delivered, false)
    assert.match(vJson.receiptNumber, /^NG-\d{4}-000001$/)

    // Admin routes reject unauthenticated or wrong Bearer token
    const unauthRes = await fetch(`${ctx.baseUrl}/api/admin/receipts`)
    assert.equal(unauthRes.status, 401)
    const wrongAuthRes = await fetch(`${ctx.baseUrl}/api/admin/receipts`, {
      headers: { Authorization: 'Bearer wrong-token' },
    })
    assert.equal(wrongAuthRes.status, 401)

    // Admin list returns Failed email status while payment remains Paid
    const listRes = await fetch(`${ctx.baseUrl}/api/admin/receipts`, {
      headers: { Authorization: `Bearer ${TEST_ADMIN_KEY}` },
    })
    assert.equal(listRes.status, 200)
    const listJson = await listRes.json()
    assert.equal(listJson.receipts.length, 1)
    assert.equal(listJson.receipts[0].receiptNumber, vJson.receiptNumber)
    assert.equal(listJson.receipts[0].paymentStatus, 'Paid')
    assert.equal(listJson.receipts[0].receiptEmailStatus, 'Failed')

    // Admin downloads PDF cleanly
    const adminPdfRes = await fetch(
      `${ctx.baseUrl}/api/admin/receipts/${vJson.receiptNumber}/pdf?download=1`,
      { headers: { Authorization: `Bearer ${TEST_ADMIN_KEY}` } }
    )
    assert.equal(adminPdfRes.status, 200)
    assert.equal(adminPdfRes.headers.get('content-type'), 'application/pdf')

    // Fix email service and retry via Admin endpoint -> Sent cleanly with same receipt number
    ctx.setFailEmail(false)
    const retryRes = await fetch(
      `${ctx.baseUrl}/api/admin/receipts/${vJson.receiptNumber}/retry-email`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${TEST_ADMIN_KEY}` },
      }
    )
    assert.equal(retryRes.status, 200)
    const retryJson = await retryRes.json()
    assert.equal(retryJson.receiptNumber, vJson.receiptNumber)
    assert.equal(retryJson.paymentStatus, 'Paid')
    assert.equal(retryJson.emailNotification.delivered, true)
    assert.equal(retryJson.emailNotification.status, 'Sent')

    const updatedRecord = ctx.bookingStore.getBookingByReference(order.bookingReference)
    assert.equal(updatedRecord.receiptEmailStatus, 'Sent')
    assert.equal(updatedRecord.receiptNumber, vJson.receiptNumber)
  } finally {
    await ctx.close()
  }
})

test('webhook generates receipt automatically if browser callback never arrived and never issues receipt without shared secret', async () => {
  // 1. Missing GOOGLE_SCRIPT_SECRET fails closed for receipt email while keeping Paid verified
  const noSecretCtx = await startReceiptTestServer({ scriptSecret: '' })
  try {
    const orderRes = await fetch(`${noSecretCtx.baseUrl}/api/create-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Meera Iyer',
        mobile: '9876501234',
        email: 'meera@example.com',
        cityDistrict: 'Bokaro',
      }),
    })
    const o = await orderRes.json()
    const whBody = JSON.stringify({
      event: 'order.paid',
      payload: {
        payment: {
          entity: {
            id: 'pay_WebhookOnly1',
            order_id: o.orderId,
            amount: 9900,
            currency: 'INR',
            created_at: Math.floor(Date.now() / 1000),
          },
        },
        order: {
          entity: {
            id: o.orderId,
            amount: 9900,
            currency: 'INR',
          },
        },
      },
    })
    const whRes = await fetch(`${noSecretCtx.baseUrl}/api/razorpay-webhook`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-razorpay-signature': signWebhook({ rawBody: whBody }),
        'x-razorpay-event-id': 'evt_wh_only_1',
      },
      body: whBody,
    })
    assert.equal(whRes.status, 200)

    const saved = noSecretCtx.bookingStore.getBookingByReference(o.bookingReference)
    assert.equal(saved.paymentStatus, 'Paid')
    assert.match(saved.receiptNumber, /^NG-\d{4}-000001$/)
    assert.equal(saved.receiptEmailStatus, 'Failed')
    assert.equal(
      noSecretCtx.emailRequests.filter((r) => r.action === 'payment_receipt').length,
      0
    )
  } finally {
    await noSecretCtx.close()
  }
})
