import express from 'express'
import { validateEnquiryPayload } from '../utils/validation.js'

/**
 * Handles Contact Us, Get a Quote, and NIRMAAN GURUKUL public enquiry notifications
 * by validating/sanitizing inputs and relaying safely through Google Apps Script.
 */
export function createEnquiryRouter({
  googleScriptNotifier,
  enquiryRateLimiter,
}) {
  const router = express.Router()

  router.post('/enquiry', enquiryRateLimiter, async (req, res) => {
    if (!googleScriptNotifier || !googleScriptNotifier.isConfigured()) {
      return res.status(503).json({
        delivered: false,
        error:
          'Enquiry email notification service is not configured on the server.',
      })
    }

    const validation = validateEnquiryPayload(req.body)
    if (!validation.valid) {
      return res.status(400).json({
        delivered: false,
        error: validation.error,
      })
    }

    const { formType, formName, fields } = validation.data

    const result = await googleScriptNotifier.notify({
      formType,
      formName,
      fields,
    })

    if (!result.ok) {
      return res.status(result.status && result.status >= 400 ? result.status : 502).json({
        delivered: false,
        error:
          result.error ||
          'Unable to deliver your enquiry notification right now. Please try again.',
      })
    }

    return res.json({
      delivered: true,
      formType,
      formName,
      submittedAt: result.submittedAt,
      submissionDate: result.submissionDate,
    })
  })

  return router
}
