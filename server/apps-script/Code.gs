/**
 * RIGHTWAY Website Enquiry & NIRMAAN GURUKUL Payment Receipt Mailer
 *
 * HOW TO DEPLOY IN GOOGLE APPS SCRIPT (script.google.com):
 * 1. Open Project Settings (gear icon) -> Script Properties -> Add Script Property:
 *      Property: GOOGLE_SCRIPT_SECRET
 *      Value:    <Exact GOOGLE_SCRIPT_SECRET from your server .env / Vercel Env>
 * 2. Replace everything in Code.gs with this file and press Cmd+S.
 * 3. Click Deploy -> Manage deployments -> Edit (pencil icon) -> Version: "New version" -> Deploy.
 *    (Important: Editing Code.gs without creating a "New version" keeps running old code!)
 */

var ENQUIRY_RECIPIENT = 'rwcpl.finance@gmail.com'
var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON)
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function constantTimeMatch(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || !a || !b) return false
  if (a.length !== b.length) return false
  var diff = 0
  for (var i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  }
  return diff === 0
}

function validateSharedSecret(providedSecret) {
  var configuredSecret = PropertiesService
    .getScriptProperties()
    .getProperty('GOOGLE_SCRIPT_SECRET')

  if (!configuredSecret) {
    return { ok: false, error: 'Script property GOOGLE_SCRIPT_SECRET is not configured.' }
  }
  if (!constantTimeMatch(String(providedSecret || ''), configuredSecret)) {
    return { ok: false, error: 'Unauthorized: invalid shared secret.' }
  }
  return { ok: true }
}

function valOf(data, keys) {
  for (var i = 0; i < keys.length; i++) {
    var v = data[keys[i]]
    if (v !== undefined && v !== null && String(v).trim() !== '') {
      return String(v).trim()
    }
  }
  return ''
}

function renderSectionBox(title, rows) {
  if (!rows || rows.length === 0) return ''
  var rowsHtml = ''
  for (var i = 0; i < rows.length; i++) {
    var borderStyle = i === rows.length - 1 ? '' : 'border-bottom:1px solid #ECE7DC;'
    rowsHtml +=
      '<tr>' +
      '<td style="padding:9px 14px;' + borderStyle + 'color:#5A6776;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;width:36%;vertical-align:top;">' +
      escapeHtml(rows[i][0]) +
      '</td>' +
      '<td style="padding:9px 14px;' + borderStyle + 'color:#0C1D33;font-size:13.5px;font-weight:500;vertical-align:top;white-space:pre-wrap;">' +
      rows[i][1] +
      '</td>' +
      '</tr>'
  }

  return (
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:14px;border:1px solid #DCD5C7;border-collapse:collapse;background:#FFFFFF;">' +
    '<tr><td colspan="2" style="background:#FAF8F3;padding:8px 14px;border-bottom:1px solid #DCD5C7;color:#0C1D33;font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;border-left:3px solid #C49B50;">' +
    escapeHtml(title) +
    '</td></tr>' +
    rowsHtml +
    '</table>'
  )
}

function formatStructuredEnquiryEmail(data) {
  var formName = valOf(data, ['Form', 'formName']) || 'Website Enquiry'
  var name = valOf(data, ['Name', 'name', 'fullName']) || 'Website Visitor'
  var paymentStatus = valOf(data, ['Payment Status', 'paymentStatus']) || 'Enquiry Only (No Payment)'
  var receiptNumber = valOf(data, ['Receipt Number', 'receiptNumber'])
  var bookingRef = valOf(data, ['Booking Reference', 'bookingReference'])
  var paymentId = valOf(data, ['Razorpay Payment ID', 'razorpayPaymentId'])
  var orderId = valOf(data, ['Razorpay Order ID', 'razorpayOrderId'])
  var phone = valOf(data, ['Mobile / Phone', 'mobile', 'phone']) || 'Not provided'
  var email = valOf(data, ['Email', 'email']) || 'Not provided'
  var org = valOf(data, ['Organisation', 'organisation'])
  var serviceArea = valOf(data, ['Service Area', 'projectType'])
  var jobCategory = valOf(data, ['Job Category', 'categoryName'])
  var appliedRole = valOf(data, ['Applied Role', 'roleTitle'])
  var experience = valOf(data, ['Experience', 'experience'])
  var qualifications = valOf(data, ['Qualifications', 'qualifications'])
  var expectedComp = valOf(data, ['Expected Compensation', 'expectedCompensation'])
  var location = valOf(data, ['Project Location', 'location'])
  var city = valOf(data, ['City / District', 'cityDistrict'])
  var subjectLine = valOf(data, ['Subject'])
  var timing = valOf(data, ['Preferred Timing', 'preferredTiming'])
  var message = valOf(data, ['Message / Details', 'message', 'description', 'learningInterest'])
  var dateStr = valOf(data, ['Date', 'submissionDate']) || new Date().toUTCString()

  var isPaid = paymentStatus.toUpperCase().indexOf('PAID') === 0
  var isCareer = formName.toUpperCase().indexOf('CAREER') !== -1
  var isNirmaan = formName.toUpperCase().indexOf('NIRMAAN') !== -1
  var brandKicker = isNirmaan ? 'NIRMAAN GURUKUL' : 'RIGHT WAY COMMERCE PRIVATE LIMITED'

  var statusBg = isPaid ? '#ECFDF5' : isCareer ? '#EFF6FF' : '#FAF8F3'
  var statusBorder = isPaid ? '#047857' : isCareer ? '#1D4ED8' : '#C49B50'
  var statusText = isPaid ? '#047857' : isCareer ? '#1E40AF' : '#8A692C'

  // Section 1: Summary & Payment Status Box
  var summaryRows = [
    ['Form', '<strong>' + escapeHtml(formName) + '</strong>'],
    [
      isCareer ? 'Application Status' : 'Payment Status',
      '<span style="display:inline-block;padding:3px 10px;background:' +
        statusBg +
        ';border:1px solid ' +
        statusBorder +
        ';color:' +
        statusText +
        ';font-size:12px;font-weight:700;">' +
        escapeHtml(paymentStatus) +
        '</span>',
    ],
    ['Submitted Date', escapeHtml(dateStr)],
  ]
  if (receiptNumber) summaryRows.push(['Receipt Number', '<strong>' + escapeHtml(receiptNumber) + '</strong>'])
  if (bookingRef) summaryRows.push(['Booking Reference', escapeHtml(bookingRef)])
  if (paymentId) summaryRows.push(['Razorpay Payment ID', '<span style="font-family:monospace;">' + escapeHtml(paymentId) + '</span>'])
  if (orderId) summaryRows.push(['Razorpay Order ID', '<span style="font-family:monospace;">' + escapeHtml(orderId) + '</span>'])

  // Section 2: Contact Details Box
  var contactRows = [
    ['Name', '<strong>' + escapeHtml(name) + '</strong>'],
    ['Mobile / Phone', escapeHtml(phone)],
    [
      'Email',
      EMAIL_RE.test(email)
        ? '<a href="mailto:' + escapeHtml(email) + '" style="color:#0C1D33;text-decoration:underline;">' + escapeHtml(email) + '</a>'
        : escapeHtml(email),
    ],
  ]
  if (org) contactRows.push(['Organisation', escapeHtml(org)])
  if (city) contactRows.push(['City / District', escapeHtml(city)])
  if (location) contactRows.push(['Project Location', escapeHtml(location)])

  // Section 3: Enquiry / Role Application Details Box
  var enquiryRows = []
  if (jobCategory) enquiryRows.push(['Job Category', '<strong>' + escapeHtml(jobCategory) + '</strong>'])
  if (appliedRole) enquiryRows.push(['Applied Role', '<strong>' + escapeHtml(appliedRole) + '</strong>'])
  if (experience) enquiryRows.push(['Experience', escapeHtml(experience)])
  if (qualifications) enquiryRows.push(['Qualifications / Trade Cert.', escapeHtml(qualifications)])
  if (expectedComp) enquiryRows.push(['Expected Compensation', escapeHtml(expectedComp)])
  if (serviceArea) enquiryRows.push(['Service Area', '<strong>' + escapeHtml(serviceArea) + '</strong>'])
  if (subjectLine) enquiryRows.push(['Subject', '<strong>' + escapeHtml(subjectLine) + '</strong>'])
  if (timing) enquiryRows.push(['Preferred Timing', escapeHtml(timing)])
  if (message) enquiryRows.push(['Message / Details', escapeHtml(message)])

  var htmlBody =
    '<div style="background:#F4F2EC;padding:24px 12px;font-family:Arial,Helvetica,sans-serif;">' +
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;margin:0 auto;background:#FFFFFF;border:1px solid #DCD5C7;border-collapse:collapse;">' +
    // Navy Header Box
    '<tr><td style="background:#0C1D33;padding:20px 24px;border-bottom:3px solid #C49B50;">' +
    '<div style="color:#C49B50;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;">' + escapeHtml(brandKicker) + '</div>' +
    '<div style="color:#FFFFFF;font-size:20px;font-weight:700;margin-top:6px;">' + escapeHtml(formName) + '</div>' +
    '<div style="color:#CBD5E1;font-size:12px;margin-top:4px;">Received on ' + escapeHtml(dateStr) + '</div>' +
    '</td></tr>' +
    // Inner Padded Content Area with Structured Boxes
    '<tr><td style="padding:20px 22px;background:#FFFFFF;">' +
    renderSectionBox('Status & Reference', summaryRows) +
    renderSectionBox('Contact Details', contactRows) +
    renderSectionBox('Submission Details', enquiryRows) +
    '</td></tr>' +
    // Footer Box
    '<tr><td style="background:#FAF8F3;padding:12px 24px;border-top:1px solid #DCD5C7;color:#5A6776;font-size:11.5px;">' +
    'Automated website notification delivered to <strong>' + escapeHtml(ENQUIRY_RECIPIENT) + '</strong>.' +
    '</td></tr>' +
    '</table>' +
    '</div>'

  // Plain-text fallback cleanly structured too
  var textLines = [
    brandKicker + ' — ' + formName,
    '==================================================',
    'Name: ' + name,
    'Payment Status: ' + paymentStatus,
    'Mobile / Phone: ' + phone,
    'Email: ' + email,
    'Date: ' + dateStr,
  ]
  if (receiptNumber) textLines.push('Receipt Number: ' + receiptNumber)
  if (bookingRef) textLines.push('Booking Reference: ' + bookingRef)
  if (paymentId) textLines.push('Razorpay Payment ID: ' + paymentId)
  if (org) textLines.push('Organisation: ' + org)
  if (jobCategory) textLines.push('Job Category: ' + jobCategory)
  if (appliedRole) textLines.push('Applied Role: ' + appliedRole)
  if (experience) textLines.push('Experience: ' + experience)
  if (qualifications) textLines.push('Qualifications: ' + qualifications)
  if (expectedComp) textLines.push('Expected Compensation: ' + expectedComp)
  if (serviceArea) textLines.push('Service Area: ' + serviceArea)
  if (location) textLines.push('Project Location: ' + location)
  if (city) textLines.push('City / District: ' + city)
  if (subjectLine) textLines.push('Subject: ' + subjectLine)
  if (timing) textLines.push('Preferred Timing: ' + timing)
  if (message) {
    textLines.push('')
    textLines.push('Message / Details:')
    textLines.push(message)
  }

  return {
    textBody: textLines.join('\n'),
    htmlBody: htmlBody,
  }
}

function formatCustomerReceiptHtml(data) {
  var paragraphs = String(data.body || '')
    .split('\n\n')
    .map(function (p) {
      return '<p style="margin:0 0 12px;color:#0C1D33;font-size:14px;line-height:1.6;white-space:pre-line;">' + escapeHtml(p) + '</p>'
    })
    .join('')

  return (
    '<div style="background:#F4F2EC;padding:24px 12px;font-family:Arial,Helvetica,sans-serif;">' +
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#FFFFFF;border:1px solid #DCD5C7;border-collapse:collapse;">' +
    '<tr><td style="background:#0C1D33;padding:20px 24px;border-bottom:3px solid #C49B50;">' +
    '<div style="color:#C49B50;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;">NIRMAAN GURUKUL</div>' +
    '<div style="color:#FFFFFF;font-size:19px;font-weight:700;margin-top:4px;">Payment Receipt Confirmation</div>' +
    '</td></tr>' +
    '<tr><td style="padding:22px 24px;">' +
    paragraphs +
    (data.receiptNumber
      ? '<div style="margin-top:16px;padding:12px 14px;background:#FAF8F3;border:1px solid #DCD5C7;border-left:3px solid #C49B50;font-size:12.5px;color:#0C1D33;"><strong>Receipt Number:</strong> ' +
        escapeHtml(data.receiptNumber) +
        ' &nbsp;|&nbsp; <strong>Status:</strong> <span style="color:#047857;font-weight:700;">PAID (Rs. 99.00)</span></div>'
      : '') +
    '</td></tr>' +
    '<tr><td style="background:#FAF8F3;padding:12px 24px;border-top:1px solid #DCD5C7;color:#5A6776;font-size:11.5px;">' +
    'Issued by RIGHT WAY COMMERCE PRIVATE LIMITED · Queries: ' + escapeHtml(ENQUIRY_RECIPIENT) +
    '</td></tr>' +
    '</table>' +
    '</div>'
  )
}

function sendVisitorEnquiryConfirmation(data) {
  var senderEmail = valOf(data, ['Email', 'email']).toLowerCase()
  if (!EMAIL_RE.test(senderEmail) || senderEmail === ENQUIRY_RECIPIENT.toLowerCase()) {
    return false
  }

  var formName = valOf(data, ['Form', 'formName']) || 'Website Enquiry'
  var senderName = valOf(data, ['Name', 'name', 'fullName']) || 'Visitor'
  var dateStr = valOf(data, ['Date', 'submissionDate']) || new Date().toUTCString()
  var isNirmaan = formName.toUpperCase().indexOf('NIRMAAN') !== -1

  var brandName = isNirmaan ? 'NIRMAAN GURUKUL' : 'RIGHT WAY COMMERCE PRIVATE LIMITED'
  var subject = isNirmaan
    ? 'Enquiry Received — NIRMAAN GURUKUL'
    : 'Thank You for Contacting RIGHT WAY COMMERCE PRIVATE LIMITED'

  var textBody = [
    'Dear ' + senderName + ',',
    '',
    'Thank you for reaching out to ' + brandName + ' via our ' + formName + ' form.',
    'We have received your details and our team will connect with you as soon as possible.',
    '',
    'Form: ' + formName,
    'Submitted On: ' + dateStr,
    '',
    'Warm regards,',
    brandName,
  ].join('\n')

  var htmlBody =
    '<div style="background:#F4F2EC;padding:24px 12px;font-family:Arial,Helvetica,sans-serif;">' +
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;margin:0 auto;background:#FFFFFF;border:1px solid #DCD5C7;border-collapse:collapse;">' +
    '<tr><td style="background:#0C1D33;padding:18px 24px;border-bottom:3px solid #C49B50;">' +
    '<div style="color:#C49B50;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;">' + escapeHtml(brandName) + '</div>' +
    '<div style="color:#FFFFFF;font-size:18px;font-weight:700;margin-top:4px;">Enquiry Confirmation</div>' +
    '</td></tr>' +
    '<tr><td style="padding:22px 24px;color:#0C1D33;font-size:14px;line-height:1.65;">' +
    '<p style="margin:0 0 12px;">Dear <strong>' + escapeHtml(senderName) + '</strong>,</p>' +
    '<p style="margin:0 0 12px;">Thank you for contacting <strong>' + escapeHtml(brandName) + '</strong> via our <strong>' + escapeHtml(formName) + '</strong> form.</p>' +
    '<p style="margin:0 0 16px;">We have received your details and <strong>our team will connect with you as soon as possible</strong>.</p>' +
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #DCD5C7;border-left:3px solid #C49B50;background:#FAF8F3;border-collapse:collapse;">' +
    '<tr><td style="padding:10px 14px;font-size:12.5px;color:#5A6776;width:36%;"><strong>Form</strong></td><td style="padding:10px 14px;font-size:12.5px;color:#0C1D33;">' + escapeHtml(formName) + '</td></tr>' +
    '<tr><td style="padding:10px 14px;font-size:12.5px;color:#5A6776;border-top:1px solid #ECE7DC;"><strong>Submitted On</strong></td><td style="padding:10px 14px;font-size:12.5px;color:#0C1D33;border-top:1px solid #ECE7DC;">' + escapeHtml(dateStr) + '</td></tr>' +
    '</table>' +
    '<p style="margin:18px 0 0;color:#5A6776;font-size:13px;">Warm regards,<br/><strong style="color:#0C1D33;">' + escapeHtml(brandName) + '</strong></p>' +
    '</td></tr>' +
    '<tr><td style="background:#FAF8F3;padding:11px 24px;border-top:1px solid #DCD5C7;color:#5A6776;font-size:11px;">' +
    'Note: This is an automated acknowledgement of your enquiry. Need urgent assistance? Reply to ' + escapeHtml(ENQUIRY_RECIPIENT) + '.' +
    '</td></tr>' +
    '</table>' +
    '</div>'

  MailApp.sendEmail({
    to: senderEmail,
    subject: subject,
    body: textBody,
    htmlBody: htmlBody,
    name: brandName,
    replyTo: ENQUIRY_RECIPIENT,
  })
  return true
}

function sendVisitorCareerConfirmation(data) {
  var senderEmail = valOf(data, ['Email', 'email']).toLowerCase()
  if (!EMAIL_RE.test(senderEmail) || senderEmail === ENQUIRY_RECIPIENT.toLowerCase()) {
    return false
  }

  var candidateName = valOf(data, ['Name', 'fullName', 'name']) || 'Candidate'
  var jobCategory = valOf(data, ['Job Category', 'categoryName']) || 'Construction & Corporate'
  var appliedRole = valOf(data, ['Applied Role', 'roleTitle']) || 'General Role'
  var dateStr = valOf(data, ['Date', 'submissionDate']) || new Date().toUTCString()
  var resumeStatus = data.resumeFilename
    ? 'Attached (' + String(data.resumeFilename) + ')'
    : 'No file attached (profile notes received)'

  var brandName = 'RIGHT WAY COMMERCE PRIVATE LIMITED'
  var subject = 'Application Received — ' + appliedRole + ' | ' + brandName

  var textBody = [
    'Dear ' + candidateName + ',',
    '',
    'Thank you for applying for a career opportunity with ' + brandName + '.',
    'We have received your application and our HR & hiring team will connect with you if your profile is shortlisted.',
    '',
    'Job Category: ' + jobCategory,
    'Applied Role: ' + appliedRole,
    'Resume: ' + resumeStatus,
    'Submitted On: ' + dateStr,
    '',
    'Warm regards,',
    'HR Team — ' + brandName,
  ].join('\n')

  var htmlBody =
    '<div style="background:#F4F2EC;padding:24px 12px;font-family:Arial,Helvetica,sans-serif;">' +
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;margin:0 auto;background:#FFFFFF;border:1px solid #DCD5C7;border-collapse:collapse;">' +
    '<tr><td style="background:#0C1D33;padding:18px 24px;border-bottom:3px solid #C49B50;">' +
    '<div style="color:#C49B50;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;">' + escapeHtml(brandName) + '</div>' +
    '<div style="color:#FFFFFF;font-size:18px;font-weight:700;margin-top:4px;">Career Application Received</div>' +
    '</td></tr>' +
    '<tr><td style="padding:22px 24px;color:#0C1D33;font-size:14px;line-height:1.65;">' +
    '<p style="margin:0 0 12px;">Dear <strong>' + escapeHtml(candidateName) + '</strong>,</p>' +
    '<p style="margin:0 0 12px;">Thank you for applying to <strong>' + escapeHtml(brandName) + '</strong>.</p>' +
    '<p style="margin:0 0 16px;">We have received your application details and <strong>our HR &amp; hiring team will reach out to you as soon as possible</strong> if your profile is shortlisted.</p>' +
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #DCD5C7;border-left:3px solid #C49B50;background:#FAF8F3;border-collapse:collapse;">' +
    '<tr><td style="padding:10px 14px;font-size:12.5px;color:#5A6776;width:36%;"><strong>Category</strong></td><td style="padding:10px 14px;font-size:12.5px;color:#0C1D33;">' + escapeHtml(jobCategory) + '</td></tr>' +
    '<tr><td style="padding:10px 14px;font-size:12.5px;color:#5A6776;border-top:1px solid #ECE7DC;"><strong>Applied Role</strong></td><td style="padding:10px 14px;font-size:12.5px;color:#0C1D33;border-top:1px solid #ECE7DC;"><strong>' + escapeHtml(appliedRole) + '</strong></td></tr>' +
    '<tr><td style="padding:10px 14px;font-size:12.5px;color:#5A6776;border-top:1px solid #ECE7DC;"><strong>Resume Status</strong></td><td style="padding:10px 14px;font-size:12.5px;color:#0C1D33;border-top:1px solid #ECE7DC;">' + escapeHtml(resumeStatus) + '</td></tr>' +
    '<tr><td style="padding:10px 14px;font-size:12.5px;color:#5A6776;border-top:1px solid #ECE7DC;"><strong>Submitted On</strong></td><td style="padding:10px 14px;font-size:12.5px;color:#0C1D33;border-top:1px solid #ECE7DC;">' + escapeHtml(dateStr) + '</td></tr>' +
    '</table>' +
    '<p style="margin:18px 0 0;color:#5A6776;font-size:13px;">Warm regards,<br/><strong style="color:#0C1D33;">HR Team · ' + escapeHtml(brandName) + '</strong></p>' +
    '</td></tr>' +
    '<tr><td style="background:#FAF8F3;padding:11px 24px;border-top:1px solid #DCD5C7;color:#5A6776;font-size:11px;">' +
    'Automated acknowledgement · Queries: ' + escapeHtml(ENQUIRY_RECIPIENT) +
    '</td></tr>' +
    '</table>' +
    '</div>'

  MailApp.sendEmail({
    to: senderEmail,
    subject: subject,
    body: textBody,
    htmlBody: htmlBody,
    name: brandName,
    replyTo: ENQUIRY_RECIPIENT,
  })
  return true
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ ok: false, result: 'error', error: 'Empty request body.' })
    }

    var data = JSON.parse(e.postData.contents)
    var action = String(data.action || 'enquiry')

    if (action === 'payment_receipt') {
      var auth = validateSharedSecret(data.sharedSecret)
      if (!auth.ok) {
        return jsonResponse({ ok: false, result: 'error', error: auth.error })
      }

      var toEmail = String(data.recipientEmail || data.to || '').trim()
      var subject = String(data.subject || '').trim()
      var body = String(data.body || '').trim()
      var pdfFilename = String(data.pdfFilename || 'NIRMAAN-GURUKUL-Payment-Receipt.pdf').trim()
      var pdfBase64 = String(data.pdfBase64 || '').trim()

      if (!EMAIL_RE.test(toEmail)) {
        return jsonResponse({ ok: false, result: 'error', error: 'Invalid customer email address.' })
      }
      if (!subject || !body) {
        return jsonResponse({ ok: false, result: 'error', error: 'Missing email subject or body.' })
      }
      if (!pdfBase64) {
        return jsonResponse({ ok: false, result: 'error', error: 'Missing Base64 PDF content.' })
      }

      var pdfBytes = Utilities.base64Decode(pdfBase64)
      var pdfBlob = Utilities.newBlob(pdfBytes, 'application/pdf', pdfFilename)

      MailApp.sendEmail({
        to: toEmail,
        subject: subject,
        body: body,
        htmlBody: formatCustomerReceiptHtml(data),
        name: 'NIRMAAN GURUKUL',
        replyTo: ENQUIRY_RECIPIENT,
        attachments: [pdfBlob],
      })

      return jsonResponse({
        ok: true,
        result: 'success',
        action: 'payment_receipt',
        recipientEmail: toEmail,
        filename: pdfFilename,
      })
    }

    if (action === 'career_application') {
      var careerAuth = validateSharedSecret(data.sharedSecret)
      if (!careerAuth.ok) {
        return jsonResponse({ ok: false, result: 'error', error: careerAuth.error })
      }

      var candidateName = valOf(data, ['Name', 'fullName', 'name']) || 'Candidate'
      var candidateEmail = valOf(data, ['Email', 'email'])
      var careerRole = valOf(data, ['Applied Role', 'roleTitle']) || 'General Application'
      var careerSubject = String(
        data.subject || ('[Career Application] ' + careerRole + ' — ' + candidateName)
      ).trim()
      var careerFormatted = formatStructuredEnquiryEmail(data)

      var careerAttachments = []
      if (data.resumeBase64 && data.resumeFilename && data.resumeMimeType) {
        var resumeBytes = Utilities.base64Decode(String(data.resumeBase64))
        careerAttachments.push(
          Utilities.newBlob(resumeBytes, String(data.resumeMimeType), String(data.resumeFilename))
        )
      }

      var careerMailOptions = {
        to: ENQUIRY_RECIPIENT,
        subject: careerSubject,
        body: careerFormatted.textBody,
        htmlBody: careerFormatted.htmlBody,
        name: 'RIGHTWAY Careers Portal',
      }
      if (EMAIL_RE.test(candidateEmail)) {
        careerMailOptions.replyTo = candidateEmail
      }
      if (careerAttachments.length > 0) {
        careerMailOptions.attachments = careerAttachments
      }

      MailApp.sendEmail(careerMailOptions)

      var candidateConfirmationSent = false
      try {
        candidateConfirmationSent = sendVisitorCareerConfirmation(data)
      } catch (_careerAckErr) {
        candidateConfirmationSent = false
      }

      return jsonResponse({
        ok: true,
        result: 'success',
        action: 'career_application',
        recipientEmail: ENQUIRY_RECIPIENT,
        resumeAttached: careerAttachments.length > 0,
        userConfirmationSent: candidateConfirmationSent,
      })
    }

    // Website Enquiries & Internal Paid Booking Summaries -> rwcpl.finance@gmail.com
    var formName = valOf(data, ['Form', 'formName']) || 'Website Enquiry'
    var senderName = valOf(data, ['Name', 'name', 'fullName'])
    var enquirySubject = String(
      data.subject || ('[' + formName + '] ' + (senderName || 'New Submission'))
    ).trim()
    var senderEmail = valOf(data, ['Email', 'email'])
    var formatted = formatStructuredEnquiryEmail(data)

    var mailOptions = {
      to: ENQUIRY_RECIPIENT,
      subject: enquirySubject,
      body: formatted.textBody,
      htmlBody: formatted.htmlBody,
      name: 'RIGHTWAY Website Enquiry System',
    }
    if (EMAIL_RE.test(senderEmail)) {
      mailOptions.replyTo = senderEmail
    }

    MailApp.sendEmail(mailOptions)

    // For enquiries (Contact Us, Get a Quote, NIRMAAN enquiry — NOT already-Paid notifications
    // which get their dedicated PDF Payment Receipt), send a polite confirmation to the submitter.
    var paymentStatus = valOf(data, ['Payment Status', 'paymentStatus'])
    var isPaidSummary = paymentStatus.toUpperCase().indexOf('PAID') === 0
    var userConfirmationSent = false
    if (!isPaidSummary) {
      try {
        userConfirmationSent = sendVisitorEnquiryConfirmation(data)
      } catch (_ackErr) {
        userConfirmationSent = false
      }
    }

    return jsonResponse({
      ok: true,
      result: 'success',
      action: 'enquiry',
      recipientEmail: ENQUIRY_RECIPIENT,
      userConfirmationSent: userConfirmationSent,
    })
  } catch (err) {
    return jsonResponse({
      ok: false,
      result: 'error',
      error: err && err.message ? err.message : 'Unexpected Apps Script error.',
    })
  }
}
