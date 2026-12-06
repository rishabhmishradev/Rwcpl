import express from 'express'
import { validateCareerApplicationPayload } from '../utils/validation.js'

/**
 * Handles Careers / Job Application submissions with optional resume attachment
 * relayed safely through authenticated Google Apps Script.
 */
export function createCareerRouter({
  googleScriptNotifier,
  enquiryRateLimiter,
}) {
  const router = express.Router()

  router.post('/career-application', enquiryRateLimiter, async (req, res) => {
    if (!googleScriptNotifier || !googleScriptNotifier.isConfigured()) {
      return res.status(503).json({
        delivered: false,
        error: 'Career application email service is not configured on the server.',
      })
    }

    if (
      typeof googleScriptNotifier.isReceiptEmailConfigured === 'function' &&
      !googleScriptNotifier.isReceiptEmailConfigured()
    ) {
      return res.status(503).json({
        delivered: false,
        error: 'Career application mail relay authentication is not configured on the server.',
      })
    }

    const validation = validateCareerApplicationPayload(req.body)
    if (!validation.valid) {
      return res.status(400).json({
        delivered: false,
        error: validation.error,
      })
    }

    const application = validation.data
    const result = await googleScriptNotifier.sendCareerApplication({ application })

    if (!result.ok) {
      return res.status(result.status && result.status >= 400 ? result.status : 502).json({
        delivered: false,
        error:
          result.error ||
          'Unable to submit your career application right now. Please try again.',
      })
    }

    return res.json({
      delivered: true,
      applicantName: application.fullName,
      categoryName: application.categoryName,
      roleTitle: application.roleTitle,
      resumeAttached: Boolean(application.resume),
      resumeFilename: application.resume?.filename || null,
      submissionDate: result.submissionDate,
    })
  })

  return router
}
