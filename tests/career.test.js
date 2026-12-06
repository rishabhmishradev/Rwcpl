import test from 'node:test'
import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { Duplex } from 'node:stream'
import vm from 'node:vm'
import { createApp } from '../server/app.js'
import { loadConfig } from '../server/config/env.js'
import { createBookingStore } from '../server/services/bookingStore.js'
import { createGoogleScriptNotifier } from '../server/services/googleScriptService.js'
import {
  buildEnquiryRateLimiter,
  buildPaymentRateLimiter,
  buildWebhookRateLimiter,
} from '../server/middleware/security.js'
import { validateResumeFile, sanitizeResumeFilename } from '../server/utils/resumeValidation.js'
import { CAREER_CATEGORIES, MAX_RESUME_BYTES } from '../shared/careersCatalog.js'

const VALID_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbCareerTestDeploy1234567890/exec'
const TEST_SCRIPT_SECRET = crypto.randomBytes(24).toString('hex')
const SAMPLE_PDF_BASE64 = Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n').toString('base64')
const SAMPLE_PNG_BASE64 = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
]).toString('base64')

/**
 * Invokes the full Express app pipeline in-process without opening a TCP socket.
 */
function dispatchInProcess(app, { method = 'POST', url = '/api/career-application', headers = {}, body = '' }) {
  return new Promise((resolve, reject) => {
    const bodyBuffer = Buffer.isBuffer(body) ? body : Buffer.from(String(body || ''), 'utf8')
    const socket = new Duplex({
      read() {},
      write(_chunk, _enc, cb) {
        cb()
      },
    })
    socket.remoteAddress = '127.0.0.1'

    const req = new http.IncomingMessage(socket)
    req.method = method
    req.url = url
    req.headers = {
      host: 'localhost:5173',
      'content-type': 'application/json',
      'content-length': String(bodyBuffer.length),
      ...headers,
    }

    const res = new http.ServerResponse(req)
    const chunks = []
    const origWrite = res.write.bind(res)
    const origEnd = res.end.bind(res)

    res.write = (chunk, encoding, cb) => {
      if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding))
      return origWrite(chunk, encoding, cb)
    }
    res.end = (chunk, encoding, cb) => {
      if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding))
      const raw = Buffer.concat(chunks).toString('utf8')
      let parsed = null
      try {
        parsed = raw ? JSON.parse(raw) : null
      } catch {
        parsed = raw
      }
      resolve({ status: res.statusCode, headers: res.getHeaders(), body: parsed, raw })
      return origEnd(chunk, encoding, cb)
    }

    app.on('error', reject)
    app(req, res)
    process.nextTick(() => {
      req.push(bodyBuffer)
      req.push(null)
    })
  })
}

function createCareerTestApp({
  scriptUrl = VALID_SCRIPT_URL,
  sharedSecret = TEST_SCRIPT_SECRET,
} = {}) {
  const sentRequests = []
  const fakeFetch = async (url, init) => {
    sentRequests.push({
      url,
      method: init?.method,
      body: JSON.parse(init?.body || '{}'),
    })
    return new Response(
      JSON.stringify({ ok: true, result: 'success', action: 'career_application' }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    )
  }

  const config = loadConfig({
    razorpayKeyId: 'rzp_test_ephemeral_career_123',
    razorpayKeySecret: crypto.randomBytes(24).toString('hex'),
    razorpayWebhookSecret: crypto.randomBytes(24).toString('hex'),
    googleScriptUrl: scriptUrl,
    googleScriptSecret: sharedSecret,
    bookingStorePath: null,
    enquiryRecipientEmail: 'rwcpl.finance@gmail.com',
    frontendOrigin: 'http://localhost:5173',
  })

  const googleScriptNotifier = createGoogleScriptNotifier({
    scriptUrl: config.googleScriptUrl,
    sharedSecret: config.googleScriptSecret,
    recipientEmail: config.enquiryRecipientEmail,
    fetchImpl: fakeFetch,
  })

  const { app } = createApp({
    config,
    bookingStore: createBookingStore(),
    googleScriptNotifier,
    paymentRateLimiter: buildPaymentRateLimiter({ windowMs: 60_000, max: 200 }),
    webhookRateLimiter: buildWebhookRateLimiter({ windowMs: 60_000, max: 200 }),
    enquiryRateLimiter: buildEnquiryRateLimiter({ windowMs: 60_000, max: 200 }),
  })

  return { app, sentRequests }
}

test('careers catalog covers key management, engineering, and skilled trades like plumber, fitter, electrician', () => {
  const allTitles = CAREER_CATEGORIES.flatMap((c) => c.roles.map((r) => r.title.toLowerCase()))
  for (const keyword of [
    'managing director',
    'general manager',
    'project manager',
    'tender manager',
    'finance manager',
    'civil engineer',
    'procurement officer',
    'site supervisor',
    'hr executive',
    'plumber',
    'fitter',
    'electrician',
  ]) {
    assert.ok(
      allTitles.some((title) => title.includes(keyword)),
      `Missing expected construction role containing "${keyword}"`
    )
  }
})

test('resumeValidation sanitizes paths and enforces magic-byte & size allow-lists', () => {
  const sanitized = sanitizeResumeFilename('../../evil folder/My Resume (Final)!!.pdf')
  assert.equal(sanitized.filename, 'My_Resume_Final.pdf')

  const validPdf = validateResumeFile({
    filename: '../../Priya_CV.pdf',
    mimeType: 'text/html',
    base64: `data:application/pdf;base64,${SAMPLE_PDF_BASE64}`,
  })
  assert.equal(validPdf.valid, true)
  assert.equal(validPdf.data.filename, 'Priya_CV.pdf')
  assert.equal(validPdf.data.mimeType, 'application/pdf')

  const validPng = validateResumeFile({
    filename: 'fitter-bio.png',
    base64: SAMPLE_PNG_BASE64,
  })
  assert.equal(validPng.valid, true)
  assert.equal(validPng.data.mimeType, 'image/png')

  const spoofedPdf = validateResumeFile({
    filename: 'malware.pdf',
    base64: Buffer.from('<script>alert(1)</script>').toString('base64'),
  })
  assert.equal(spoofedPdf.valid, false)

  const exeUpload = validateResumeFile({
    filename: 'payload.exe',
    base64: SAMPLE_PDF_BASE64,
  })
  assert.equal(exeUpload.valid, false)

  const oversized = Buffer.alloc(MAX_RESUME_BYTES + 100, 0x41)
  oversized.write('%PDF-', 0)
  const hugeCheck = validateResumeFile({
    filename: 'huge.pdf',
    base64: oversized.toString('base64'),
  })
  assert.equal(hugeCheck.valid, false)
})

test('POST /api/career-application delivers category, role, and PDF resume attachment via Google Apps Script', async () => {
  const { app, sentRequests } = createCareerTestApp()
  const res = await dispatchInProcess(app, {
    url: '/api/career-application',
    body: JSON.stringify({
      category: 'skilled-trades',
      role: 'electrician',
      fullName: 'Ramesh\r\nKumar <script>',
      phone: '+91 9876543210',
      email: 'RAMESH@EXAMPLE.COM',
      currentCity: 'Ranchi',
      experience: '3–5 Years',
      qualifications: 'ITI Electrician & Wireman License',
      expectedCompensation: '22,000 / month',
      coverNote: '5 years experience in industrial & highway site electrical panels.',
      resume: {
        filename: '../uploads/Ramesh_Resume.pdf',
        mimeType: 'application/pdf',
        base64: SAMPLE_PDF_BASE64,
      },
      _hp: '',
      formLoadedAt: Date.now() - 5000,
    }),
  })

  assert.equal(res.status, 200)
  assert.equal(res.body.delivered, true)
  assert.equal(res.body.categoryName, 'Skilled Trades & Site Technicians')
  assert.equal(res.body.roleTitle, 'Electrician (Site & Industrial)')
  assert.equal(res.body.resumeAttached, true)
  assert.equal(res.body.resumeFilename, 'Ramesh_Resume.pdf')

  assert.equal(sentRequests.length, 1)
  const relayed = sentRequests[0].body
  assert.equal(relayed.action, 'career_application')
  assert.equal(relayed.sharedSecret, TEST_SCRIPT_SECRET)
  assert.equal(relayed['Job Category'], 'Skilled Trades & Site Technicians')
  assert.equal(relayed['Applied Role'], 'Electrician (Site & Industrial)')
  assert.equal(relayed.Name, 'Ramesh Kumar script')
  assert.equal(relayed.resumeFilename, 'Ramesh_Resume.pdf')
  assert.equal(relayed.resumeMimeType, 'application/pdf')
  assert.equal(relayed.resumeBase64, SAMPLE_PDF_BASE64)
})

test('POST /api/career-application validates trade fallback, rejects mismatched roles, bots, missing secret, and >4MB JSON', async () => {
  const { app } = createCareerTestApp()

  // 1. Valid application without PDF resume when coverNote >= 10 chars
  const okNoFile = await dispatchInProcess(app, {
    url: '/api/career-application',
    body: JSON.stringify({
      category: 'skilled-trades',
      role: 'plumber',
      fullName: 'Suresh Mahato',
      phone: '9876543211',
      email: 'suresh@example.com',
      currentCity: 'Dhanbad',
      experience: '5–10 Years',
      coverNote: 'Experienced in GI, PVC, HDPE pipelines and drainage lines on road projects.',
      _hp: '',
      formLoadedAt: Date.now() - 3000,
    }),
  })
  assert.equal(okNoFile.status, 200)
  assert.equal(okNoFile.body.resumeAttached, false)

  // 2. Reject mismatched category & role
  const badRole = await dispatchInProcess(app, {
    url: '/api/career-application',
    body: JSON.stringify({
      category: 'skilled-trades',
      role: 'managing-director',
      fullName: 'Test Candidate',
      phone: '9876543211',
      email: 'test@example.com',
      currentCity: 'Ranchi',
      experience: '1–3 Years',
      coverNote: 'Looking for site supervisor work.',
      _hp: '',
      formLoadedAt: Date.now() - 3000,
    }),
  })
  assert.equal(badRole.status, 400)

  // 3. Reject missing resume AND empty coverNote
  const emptyApp = await dispatchInProcess(app, {
    url: '/api/career-application',
    body: JSON.stringify({
      category: 'skilled-trades',
      role: 'fitter',
      fullName: 'Suresh Mahato',
      phone: '9876543211',
      email: 'suresh@example.com',
      currentCity: 'Dhanbad',
      experience: '1–3 Years',
      coverNote: '',
      _hp: '',
      formLoadedAt: Date.now() - 3000,
    }),
  })
  assert.equal(emptyApp.status, 400)

  // 4. Reject honeypot trigger
  const botAttempt = await dispatchInProcess(app, {
    url: '/api/career-application',
    body: JSON.stringify({
      category: 'skilled-trades',
      role: 'fitter',
      fullName: 'Bot User',
      phone: '9876543211',
      email: 'bot@example.com',
      currentCity: 'Ranchi',
      experience: '1–3 Years',
      coverNote: 'Automated spam message test here.',
      _hp: 'http://spam.example.com',
      formLoadedAt: Date.now() - 3000,
    }),
  })
  assert.equal(botAttempt.status, 400)

  // 5. Reject unconfigured GOOGLE_SCRIPT_SECRET (fail-closed 503)
  const unconfigured = createCareerTestApp({ sharedSecret: '' })
  const unconfRes = await dispatchInProcess(unconfigured.app, {
    url: '/api/career-application',
    body: JSON.stringify({
      category: 'skilled-trades',
      role: 'plumber',
      fullName: 'Suresh Mahato',
      phone: '9876543211',
      email: 'suresh@example.com',
      currentCity: 'Dhanbad',
      experience: '1–3 Years',
      coverNote: 'Experienced plumber applying for work.',
      _hp: '',
      formLoadedAt: Date.now() - 3000,
    }),
  })
  assert.equal(unconfRes.status, 503)

  // 6. Reject >4MB JSON payload cleanly with 413
  const hugeJson = JSON.stringify({
    category: 'skilled-trades',
    role: 'plumber',
    fullName: 'Big File',
    pad: 'A'.repeat(4 * 1024 * 1024 + 512),
  })
  const tooLargeRes = await dispatchInProcess(app, {
    url: '/api/career-application',
    body: hugeJson,
  })
  assert.equal(tooLargeRes.status, 413)
})

test('Google Apps Script Code.gs processes career_application with attachment and applicant confirmation', () => {
  const gsPath = path.resolve('server/apps-script/Code.gs')
  const gsCode = fs.readFileSync(gsPath, 'utf8')

  const sentEmails = []
  const sandbox = {
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (k) => (k === 'GOOGLE_SCRIPT_SECRET' ? TEST_SCRIPT_SECRET : null),
      }),
    },
    MailApp: {
      sendEmail: (opts) => sentEmails.push(opts),
    },
    Utilities: {
      base64Decode: (b64) => Buffer.from(b64, 'base64'),
      newBlob: (bytes, mimeType, filename) => ({ bytes, mimeType, filename }),
    },
    ContentService: {
      MimeType: { JSON: 'application/json' },
      createTextOutput: (txt) => ({
        txt,
        setMimeType() {
          return this
        },
      }),
    },
  }

  vm.runInNewContext(gsCode, sandbox)
  const payload = {
    action: 'career_application',
    sharedSecret: TEST_SCRIPT_SECRET,
    subject: '[Career Application] Civil Engineer — Road & Highway — Priya Sharma',
    Form: 'Career Application',
    Name: 'Priya Sharma',
    'Payment Status': 'Job Application · Resume Attached (Priya_Resume.pdf, 1 KB)',
    'Mobile / Phone': '+91 9876543210',
    Email: 'priya@example.com',
    'City / District': 'Ranchi',
    'Job Category': 'Civil Engineering & Planning',
    'Applied Role': 'Civil Engineer — Road & Highway',
    Experience: '3–5 Years',
    Qualifications: 'B.Tech Civil',
    'Expected Compensation': '35,000 / month',
    'Message / Details': 'Highway GSB & WMM execution experience.',
    Date: '5 Dec 2026, 11:45 am IST',
    resumeFilename: 'Priya_Resume.pdf',
    resumeMimeType: 'application/pdf',
    resumeBase64: SAMPLE_PDF_BASE64,
  }

  const out = sandbox.doPost({ postData: { contents: JSON.stringify(payload) } })
  const parsed = JSON.parse(out.txt)

  assert.equal(parsed.ok, true)
  assert.equal(parsed.action, 'career_application')
  assert.equal(parsed.recipientEmail, 'rwcpl.finance@gmail.com')
  assert.equal(parsed.resumeAttached, true)
  assert.equal(parsed.userConfirmationSent, true)
  assert.equal(sentEmails.length, 2)

  const adminMail = sentEmails[0]
  assert.equal(adminMail.to, 'rwcpl.finance@gmail.com')
  assert.equal(adminMail.replyTo, 'priya@example.com')
  assert.equal(adminMail.attachments.length, 1)
  assert.equal(adminMail.attachments[0].filename, 'Priya_Resume.pdf')
  assert.equal(adminMail.attachments[0].mimeType, 'application/pdf')
  assert.ok(adminMail.htmlBody.includes('Civil Engineer — Road &amp; Highway'))

  const applicantMail = sentEmails[1]
  assert.equal(applicantMail.to, 'priya@example.com')
  assert.ok(applicantMail.htmlBody.includes('Career Application Received'))
})
