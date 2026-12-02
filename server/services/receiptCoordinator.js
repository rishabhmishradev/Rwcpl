import { generatePaymentReceiptPdf } from './receiptPdfService.js'

/**
 * Coordinates atomic receipt numbering, A4 PDF generation, and duplicate-safe
 * customer email delivery after Razorpay cryptographic verification.
 */
export function createReceiptCoordinator({
  bookingStore,
  googleScriptNotifier = null,
  pdfGenerator = generatePaymentReceiptPdf,
}) {
  async function dispatchCustomerReceiptEmail(booking, pdf) {
    if (!booking || booking.paymentStatus !== 'Paid' || !booking.receiptNumber) {
      return {
        ok: false,
        status: 'Failed',
        error: 'Payment must be verified as Paid before sending receipt email.',
      }
    }

    if (!googleScriptNotifier?.sendCustomerReceipt) {
      const updated = bookingStore.updateReceiptEmailStatus({
        bookingReference: booking.bookingReference,
        status: 'Failed',
        error: 'Email service is not configured on the server.',
      })
      return {
        ok: false,
        status: updated?.receiptEmailStatus || 'Failed',
        error: updated?.receiptEmailError || 'Email service is not configured on the server.',
      }
    }

    if (!bookingStore.acquireReceiptEmailLock(booking.receiptNumber)) {
      const latest = bookingStore.getBookingByReference(booking.bookingReference) || booking
      return {
        ok: latest.receiptEmailStatus === 'Sent',
        status: latest.receiptEmailStatus,
        error: latest.receiptEmailError || null,
        inFlight: true,
      }
    }

    try {
      const resolvedPdf = pdf || (await pdfGenerator(booking))
      const delivery = await googleScriptNotifier.sendCustomerReceipt({
        booking,
        pdfBase64: resolvedPdf.base64,
        pdfFilename: resolvedPdf.filename,
      })

      if (delivery.ok) {
        const updated = bookingStore.updateReceiptEmailStatus({
          bookingReference: booking.bookingReference,
          status: 'Sent',
          recipientEmail: booking.email,
        })
        return {
          ok: true,
          status: 'Sent',
          submittedAt: delivery.submittedAt || updated?.receiptEmailSentAt,
          booking: updated,
        }
      }

      const updated = bookingStore.updateReceiptEmailStatus({
        bookingReference: booking.bookingReference,
        status: 'Failed',
        error: delivery.error || 'Receipt email delivery failed.',
        recipientEmail: booking.email,
      })
      return {
        ok: false,
        status: 'Failed',
        error: updated?.receiptEmailError,
        booking: updated,
      }
    } catch {
      const updated = bookingStore.updateReceiptEmailStatus({
        bookingReference: booking.bookingReference,
        status: 'Failed',
        error: 'Unexpected error while dispatching payment receipt email.',
        recipientEmail: booking.email,
      })
      return {
        ok: false,
        status: 'Failed',
        error: updated?.receiptEmailError,
        booking: updated,
      }
    } finally {
      bookingStore.releaseReceiptEmailLock(booking.receiptNumber)
    }
  }

  async function finalizeVerifiedPayment({
    bookingReference,
    razorpayOrderId,
    razorpayPaymentId,
    amount = 9900,
    currency = 'INR',
    paymentTimestamp = null,
    customerDetails = {},
  }) {
    const issueResult = bookingStore.issueVerifiedPaymentAndReceipt({
      bookingReference,
      razorpayOrderId,
      razorpayPaymentId,
      amount,
      currency,
      paymentTimestamp,
      customerDetails,
    })

    if (issueResult.conflict) {
      return { conflict: true, booking: issueResult.booking }
    }

    let booking = issueResult.booking
    const pdf = await pdfGenerator(booking)

    let emailResult
    if (booking.receiptEmailStatus === 'Sent') {
      emailResult = {
        ok: true,
        status: 'Sent',
        duplicate: true,
        submittedAt: booking.receiptEmailSentAt,
      }
    } else {
      emailResult = await dispatchCustomerReceiptEmail(booking, pdf)
      booking = bookingStore.getBookingByReference(booking.bookingReference) || booking
    }

    // Also send one clean, human-readable Paid booking summary to rwcpl.finance@gmail.com
    // strictly AFTER Razorpay verification (never duplicated on repeated callbacks/webhooks).
    if (!booking.internalNotifiedAt && googleScriptNotifier?.isConfigured?.()) {
      try {
        const internalResult = await googleScriptNotifier.notify({
          formType: 'nirmaan-gurukul-paid',
          formName: 'NIRMAAN GURUKUL Session Booking (₹99 Paid)',
          fields: {
            fullName: booking.fullName,
            mobile: booking.mobile,
            email: booking.email,
            cityDistrict: booking.cityDistrict,
            learningInterest: booking.learningInterest,
            preferredTiming: booking.preferredTiming,
            bookingReference: booking.bookingReference,
            receiptNumber: booking.receiptNumber,
            razorpayOrderId: booking.razorpayOrderId,
            razorpayPaymentId: booking.razorpayPaymentId,
            paymentStatus: 'PAID (₹99.00 INR)',
          },
        })
        if (internalResult?.ok) {
          booking = bookingStore.markInternalNotified(booking.bookingReference) || booking
        }
      } catch {
        // Non-blocking internal desk alert; customer receipt & payment status stay unaffected
      }
    }

    return {
      conflict: false,
      duplicate: issueResult.duplicate,
      booking,
      pdf,
      emailNotification: {
        delivered: booking.receiptEmailStatus === 'Sent',
        status: booking.receiptEmailStatus,
        recipient: booking.receiptEmailRecipient || booking.email || null,
        sentAt: booking.receiptEmailSentAt || null,
        error: booking.receiptEmailStatus === 'Sent' ? null : booking.receiptEmailError,
      },
    }
  }

  async function retryReceiptEmail(booking) {
    if (!booking || booking.paymentStatus !== 'Paid' || !booking.receiptNumber) {
      return {
        ok: false,
        status: 'Failed',
        error: 'Only verified Paid bookings with an issued receipt can be emailed.',
      }
    }

    const pdf = await pdfGenerator(booking)
    const emailResult = await dispatchCustomerReceiptEmail(booking, pdf)
    const updated = bookingStore.getBookingByReference(booking.bookingReference) || booking

    return {
      ok: emailResult.ok,
      booking: updated,
      emailNotification: {
        delivered: updated.receiptEmailStatus === 'Sent',
        status: updated.receiptEmailStatus,
        recipient: updated.receiptEmailRecipient || updated.email || null,
        sentAt: updated.receiptEmailSentAt || null,
        error: updated.receiptEmailStatus === 'Sent' ? null : updated.receiptEmailError,
      },
    }
  }

  return {
    finalizeVerifiedPayment,
    retryReceiptEmail,
    generatePdf: pdfGenerator,
  }
}
