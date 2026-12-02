import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'
import { RECEIPT_ISSUER } from '../config/receiptConfig.js'
import { SESSION_FEE_INR } from '../config/env.js'

const A4_WIDTH = 595.28
const A4_HEIGHT = 841.89

const COLORS = {
  navy: rgb(12 / 255, 29 / 255, 51 / 255),
  gold: rgb(196 / 255, 155 / 255, 80 / 255),
  steel: rgb(90 / 255, 103 / 255, 118 / 255),
  ivory: rgb(250 / 255, 248 / 255, 243 / 255),
  ivoryDeep: rgb(240 / 255, 236 / 255, 226 / 255),
  border: rgb(220 / 255, 213 / 255, 199 / 255),
  white: rgb(1, 1, 1),
  emerald: rgb(4 / 255, 120 / 255, 87 / 255),
  emeraldBg: rgb(236 / 255, 253 / 255, 245 / 255),
  ink: rgb(22 / 255, 34 / 255, 52 / 255),
}

// Clean WinAnsi-safe text normalizer so standard Type1 PDF fonts never throw on exotic glyphs
function toPdfSafeText(value, maxLength = 240) {
  const str = String(value ?? '')
    .replace(/₹/g, 'Rs. ')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  return str.slice(0, maxLength)
}

function formatDateTimeIST(isoString) {
  const date = isoString ? new Date(isoString) : new Date()
  if (Number.isNaN(date.getTime())) return 'N/A'
  const formatted = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(date)
  return toPdfSafeText(`${formatted} IST`)
}

function wrapText(text, font, fontSize, maxWidth) {
  const words = toPdfSafeText(text, 600).split(' ').filter(Boolean)
  if (words.length === 0) return ['-']
  const lines = []
  let current = ''

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word
    if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
      current = candidate
    } else {
      if (current) lines.push(current)
      current = word
    }
  }
  if (current) lines.push(current)
  return lines
}

/**
 * Draws a crisp vector Indian Rupee symbol (`₹`) compatible with WinAnsi standard fonts.
 */
function drawRupeeGlyph(page, { x, baselineY, size = 12, color = COLORS.navy }) {
  const scale = size / 12
  const topY = baselineY + size * 0.78
  page.drawSvgPath('M 0.8 1.5 H 7.6 M 0.8 4.4 H 6.8 M 3.2 1.5 C 6.4 1.5 6.4 7.0 1.4 7.0 M 1.4 7.0 L 6.4 11.4', {
    x,
    y: topY,
    scale,
    borderColor: color,
    borderWidth: Math.max(0.9, size * 0.085),
  })
  return 8.5 * scale
}

/**
 * Generates an executive A4 Payment Receipt PDF buffer for a verified PAID booking.
 * Fails closed unless paymentStatus === 'Paid' and receiptNumber + razorpayPaymentId exist.
 */
export async function generatePaymentReceiptPdf(booking) {
  if (
    !booking ||
    booking.paymentStatus !== 'Paid' ||
    !booking.receiptNumber ||
    !booking.razorpayPaymentId ||
    !booking.razorpayOrderId
  ) {
    throw new Error('Cannot generate receipt PDF for an unverified or unpaid booking.')
  }

  const pdfDoc = await PDFDocument.create()
  pdfDoc.setTitle(`Payment Receipt ${booking.receiptNumber}`)
  pdfDoc.setAuthor(RECEIPT_ISSUER.legalIssuer)
  pdfDoc.setSubject(`${RECEIPT_ISSUER.initiativeName} - ${RECEIPT_ISSUER.sessionName}`)
  pdfDoc.setCreator('NIRMAAN GURUKUL Payment System')

  const page = pdfDoc.addPage([A4_WIDTH, A4_HEIGHT])
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica)
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold)
  const fontSerifBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold)

  const margin = 44
  const contentWidth = A4_WIDTH - margin * 2

  // 1. Header Navy Band + Muted Gold Accent Bar
  const headerHeight = 112
  const headerBottomY = A4_HEIGHT - headerHeight
  page.drawRectangle({
    x: 0,
    y: headerBottomY,
    width: A4_WIDTH,
    height: headerHeight,
    color: COLORS.navy,
  })
  page.drawRectangle({
    x: 0,
    y: headerBottomY,
    width: A4_WIDTH,
    height: 3.5,
    color: COLORS.gold,
  })

  // Brand Emblem Box ("NG")
  const logoSize = 36
  const logoX = margin
  const logoY = A4_HEIGHT - 68
  page.drawRectangle({
    x: logoX,
    y: logoY,
    width: logoSize,
    height: logoSize,
    borderColor: COLORS.gold,
    borderWidth: 1.4,
    color: rgb(18 / 255, 41 / 255, 70 / 255),
  })
  page.drawText('NG', {
    x: logoX + 7.5,
    y: logoY + 12,
    size: 14,
    font: fontSerifBold,
    color: COLORS.gold,
  })

  // Left Brand Header
  page.drawText(RECEIPT_ISSUER.initiativeName, {
    x: logoX + logoSize + 12,
    y: logoY + 19,
    size: 15.5,
    font: fontSerifBold,
    color: COLORS.white,
  })
  page.drawText(`Issued by ${RECEIPT_ISSUER.legalIssuer}`, {
    x: logoX + logoSize + 12,
    y: logoY + 4,
    size: 8.5,
    font: fontRegular,
    color: COLORS.gold,
  })

  // Right Document Title
  const titleText = RECEIPT_ISSUER.documentTitle
  const titleWidth = fontBold.widthOfTextAtSize(titleText, 18)
  page.drawText(titleText, {
    x: A4_WIDTH - margin - titleWidth,
    y: logoY + 19,
    size: 18,
    font: fontBold,
    color: COLORS.white,
  })
  const subtitleText = RECEIPT_ISSUER.documentSubtitle
  const subWidth = fontRegular.widthOfTextAtSize(subtitleText, 8.5)
  page.drawText(subtitleText, {
    x: A4_WIDTH - margin - subWidth,
    y: logoY + 4,
    size: 8.5,
    font: fontRegular,
    color: COLORS.ivoryDeep,
  })

  // 2. Receipt Summary Strip (Ivory Card)
  let cursorY = headerBottomY - 22
  const stripHeight = 52
  const stripBottom = cursorY - stripHeight

  page.drawRectangle({
    x: margin,
    y: stripBottom,
    width: contentWidth,
    height: stripHeight,
    color: COLORS.ivory,
    borderColor: COLORS.border,
    borderWidth: 1,
  })
  page.drawRectangle({
    x: margin,
    y: stripBottom,
    width: 3,
    height: stripHeight,
    color: COLORS.gold,
  })

  // Receipt Number
  page.drawText('RECEIPT NUMBER', {
    x: margin + 16,
    y: stripBottom + 32,
    size: 7.5,
    font: fontBold,
    color: COLORS.steel,
  })
  page.drawText(toPdfSafeText(booking.receiptNumber), {
    x: margin + 16,
    y: stripBottom + 14,
    size: 12.5,
    font: fontBold,
    color: COLORS.navy,
  })

  // Receipt Generated Date
  const generatedLabel = formatDateTimeIST(booking.receiptGeneratedAt)
  page.drawText('RECEIPT DATE & TIME', {
    x: margin + 190,
    y: stripBottom + 32,
    size: 7.5,
    font: fontBold,
    color: COLORS.steel,
  })
  page.drawText(generatedLabel, {
    x: margin + 190,
    y: stripBottom + 14,
    size: 9.5,
    font: fontBold,
    color: COLORS.navy,
  })

  // Paid Status Pill
  const pillW = 68
  const pillH = 22
  const pillX = A4_WIDTH - margin - pillW - 14
  const pillY = stripBottom + 15
  page.drawRectangle({
    x: pillX,
    y: pillY,
    width: pillW,
    height: pillH,
    color: COLORS.emeraldBg,
    borderColor: COLORS.emerald,
    borderWidth: 0.9,
  })
  const paidTxt = 'PAID'
  const paidW = fontBold.widthOfTextAtSize(paidTxt, 9.5)
  page.drawText(paidTxt, {
    x: pillX + (pillW - paidW) / 2,
    y: pillY + 7,
    size: 9.5,
    font: fontBold,
    color: COLORS.emerald,
  })

  // 3. Two-Column Section: Issuer Details & Customer Details
  cursorY = stripBottom - 20
  const colGap = 16
  const colW = (contentWidth - colGap) / 2
  const cardHeight = 148
  const cardBottom = cursorY - cardHeight

  // Left Card — Issuer Details
  page.drawRectangle({
    x: margin,
    y: cardBottom,
    width: colW,
    height: cardHeight,
    color: COLORS.white,
    borderColor: COLORS.border,
    borderWidth: 1,
  })
  page.drawText('ISSUER DETAILS', {
    x: margin + 14,
    y: cursorY - 20,
    size: 8,
    font: fontBold,
    color: COLORS.gold,
  })
  page.drawLine({
    start: { x: margin + 14, y: cursorY - 26 },
    end: { x: margin + colW - 14, y: cursorY - 26 },
    thickness: 0.7,
    color: COLORS.border,
  })

  let leftY = cursorY - 42
  page.drawText(RECEIPT_ISSUER.legalIssuer, {
    x: margin + 14,
    y: leftY,
    size: 9.5,
    font: fontBold,
    color: COLORS.navy,
  })
  leftY -= 14
  page.drawText(`Initiative: ${RECEIPT_ISSUER.initiativeName}`, {
    x: margin + 14,
    y: leftY,
    size: 8.5,
    font: fontBold,
    color: COLORS.ink,
  })
  leftY -= 14
  page.drawText(`GSTIN: ${RECEIPT_ISSUER.gstin}`, {
    x: margin + 14,
    y: leftY,
    size: 8.5,
    font: fontRegular,
    color: COLORS.steel,
  })
  leftY -= 14
  const addressLines = wrapText(
    RECEIPT_ISSUER.registeredAddress,
    fontRegular,
    8.2,
    colW - 28
  )
  for (const line of addressLines.slice(0, 3)) {
    page.drawText(line, {
      x: margin + 14,
      y: leftY,
      size: 8.2,
      font: fontRegular,
      color: COLORS.steel,
    })
    leftY -= 11.5
  }
  leftY -= 3
  page.drawText(`Email: ${RECEIPT_ISSUER.officialEmail}`, {
    x: margin + 14,
    y: leftY,
    size: 8.2,
    font: fontRegular,
    color: COLORS.navy,
  })

  // Right Card — Customer Details
  const rightX = margin + colW + colGap
  page.drawRectangle({
    x: rightX,
    y: cardBottom,
    width: colW,
    height: cardHeight,
    color: COLORS.white,
    borderColor: COLORS.border,
    borderWidth: 1,
  })
  page.drawText('CUSTOMER DETAILS', {
    x: rightX + 14,
    y: cursorY - 20,
    size: 8,
    font: fontBold,
    color: COLORS.gold,
  })
  page.drawLine({
    start: { x: rightX + 14, y: cursorY - 26 },
    end: { x: rightX + colW - 14, y: cursorY - 26 },
    thickness: 0.7,
    color: COLORS.border,
  })

  let rightY = cursorY - 43
  const customerRows = [
    ['Customer Name', toPdfSafeText(booking.fullName || 'Participant', 80)],
    ['Email Address', toPdfSafeText(booking.email || 'Not provided', 80)],
    ['Mobile Number', toPdfSafeText(booking.mobile || 'Not provided', 30)],
  ]
  if (booking.cityDistrict) {
    customerRows.push(['City / District', toPdfSafeText(booking.cityDistrict, 60)])
  }

  for (const [label, val] of customerRows) {
    page.drawText(label.toUpperCase(), {
      x: rightX + 14,
      y: rightY,
      size: 7,
      font: fontBold,
      color: COLORS.steel,
    })
    rightY -= 11
    page.drawText(val, {
      x: rightX + 14,
      y: rightY,
      size: 9,
      font: fontBold,
      color: COLORS.navy,
    })
    rightY -= 16
  }

  // 4. Transaction Details Section
  cursorY = cardBottom - 22
  const tableHeaderH = 28
  page.drawRectangle({
    x: margin,
    y: cursorY - tableHeaderH,
    width: contentWidth,
    height: tableHeaderH,
    color: COLORS.navy,
  })
  page.drawText('TRANSACTION DETAILS', {
    x: margin + 14,
    y: cursorY - 18,
    size: 8.5,
    font: fontBold,
    color: COLORS.gold,
  })

  const txRows = [
    ['Session Name', RECEIPT_ISSUER.sessionName],
    ['Booking Reference', toPdfSafeText(booking.bookingReference)],
    ['Receipt Number', toPdfSafeText(booking.receiptNumber)],
    ['Razorpay Order ID', toPdfSafeText(booking.razorpayOrderId)],
    ['Razorpay Payment ID', toPdfSafeText(booking.razorpayPaymentId)],
    ['Payment Date & Time', formatDateTimeIST(booking.paymentDate || booking.verifiedAt)],
    ['Receipt Generation Time', formatDateTimeIST(booking.receiptGeneratedAt)],
    ['Currency', toPdfSafeText(booking.currency || 'INR')],
    ['Payment Status', 'PAID'],
  ]

  const rowH = 26
  let rowTop = cursorY - tableHeaderH

  txRows.forEach(([label, val], idx) => {
    const rowBottom = rowTop - rowH
    page.drawRectangle({
      x: margin,
      y: rowBottom,
      width: contentWidth,
      height: rowH,
      color: idx % 2 === 0 ? COLORS.white : COLORS.ivory,
      borderColor: COLORS.border,
      borderWidth: 0.6,
    })
    page.drawText(label, {
      x: margin + 14,
      y: rowBottom + 9,
      size: 9,
      font: fontRegular,
      color: COLORS.steel,
    })
    const valColor = label === 'Payment Status' ? COLORS.emerald : COLORS.navy
    const valFont = label === 'Payment Status' || label === 'Session Name' ? fontBold : fontRegular
    const valW = valFont.widthOfTextAtSize(val, 9.2)
    page.drawText(val, {
      x: A4_WIDTH - margin - 14 - valW,
      y: rowBottom + 9,
      size: 9.2,
      font: valFont,
      color: valColor,
    })
    rowTop = rowBottom
  })

  // Highlighted Total Amount Received Row (`₹99.00`)
  const totalH = 38
  const totalBottom = rowTop - totalH
  page.drawRectangle({
    x: margin,
    y: totalBottom,
    width: contentWidth,
    height: totalH,
    color: COLORS.ivoryDeep,
    borderColor: COLORS.gold,
    borderWidth: 1,
  })
  page.drawText('Amount Received', {
    x: margin + 14,
    y: totalBottom + 14,
    size: 10.5,
    font: fontBold,
    color: COLORS.navy,
  })

  const amountNumText = `${Number(booking.amount ? booking.amount / 100 : SESSION_FEE_INR).toFixed(2)}`
  const amountNumW = fontBold.widthOfTextAtSize(amountNumText, 13.5)
  const glyphStartX = A4_WIDTH - margin - 14 - amountNumW - 11
  drawRupeeGlyph(page, {
    x: glyphStartX,
    baselineY: totalBottom + 13,
    size: 13.5,
    color: COLORS.navy,
  })
  page.drawText(amountNumText, {
    x: glyphStartX + 10.5,
    y: totalBottom + 13,
    size: 13.5,
    font: fontBold,
    color: COLORS.navy,
  })

  // 5. Acknowledgement Note
  const noteTop = totalBottom - 20
  const noteLines = [
    'Important Notice: This document is a payment acknowledgement receipt issued by RIGHT WAY COMMERCE PRIVATE LIMITED',
    'for NIRMAAN GURUKUL Introductory Learning Session. It is NOT a GST Tax Invoice. Session scheduling confirmation',
    'will be communicated separately by the NIRMAAN GURUKUL coordination team.',
  ]
  let noteY = noteTop
  for (const line of noteLines) {
    page.drawText(line, {
      x: margin,
      y: noteY,
      size: 7.8,
      font: fontRegular,
      color: COLORS.steel,
    })
    noteY -= 11
  }

  // 6. Footer
  const footerLineY = 64
  page.drawLine({
    start: { x: margin, y: footerLineY },
    end: { x: A4_WIDTH - margin, y: footerLineY },
    thickness: 1,
    color: COLORS.gold,
  })
  const footerW = fontSerifBold.widthOfTextAtSize(RECEIPT_ISSUER.footerText, 10.5)
  page.drawText(RECEIPT_ISSUER.footerText, {
    x: (A4_WIDTH - footerW) / 2,
    y: footerLineY - 20,
    size: 10.5,
    font: fontSerifBold,
    color: COLORS.navy,
  })
  const metaFoot = `${RECEIPT_ISSUER.legalIssuer}  |  GSTIN: ${RECEIPT_ISSUER.gstin}  |  ${RECEIPT_ISSUER.officialEmail}`
  const metaFootW = fontRegular.widthOfTextAtSize(metaFoot, 7.5)
  page.drawText(metaFoot, {
    x: (A4_WIDTH - metaFootW) / 2,
    y: footerLineY - 34,
    size: 7.5,
    font: fontRegular,
    color: COLORS.steel,
  })

  const pdfBytes = await pdfDoc.save()
  const buffer = Buffer.from(pdfBytes)
  const filename =
    booking.receiptPdfFilename ||
    `NIRMAAN-GURUKUL-Receipt-${toPdfSafeText(booking.receiptNumber, 40)}.pdf`

  return {
    buffer,
    base64: buffer.toString('base64'),
    filename,
    sizeBytes: buffer.length,
  }
}
