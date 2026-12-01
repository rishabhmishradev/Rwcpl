import path from 'node:path'
import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.resolve(__dirname, '../../.env') })

export const SESSION_AMOUNT_PAISE = 9900
export const SESSION_FEE_INR = 99
export const SESSION_CURRENCY = 'INR'
export const DEFAULT_ENQUIRY_RECIPIENT = 'rwcpl.finance@gmail.com'

export function loadConfig(overrides = {}) {
  const keyId = (overrides.razorpayKeyId ?? process.env.RAZORPAY_KEY_ID ?? '').trim()
  const keySecret = (overrides.razorpayKeySecret ?? process.env.RAZORPAY_KEY_SECRET ?? '').trim()
  const webhookSecret = (
    overrides.razorpayWebhookSecret ??
    process.env.RAZORPAY_WEBHOOK_SECRET ??
    ''
  ).trim()
  const googleScriptUrl = (
    overrides.googleScriptUrl ??
    process.env.GOOGLE_SCRIPT_URL ??
    ''
  ).trim()
  const enquiryRecipientEmail = (
    overrides.enquiryRecipientEmail ??
    process.env.ENQUIRY_RECIPIENT_EMAIL ??
    DEFAULT_ENQUIRY_RECIPIENT
  ).trim()

  const parsedPort = Number(
    overrides.port ?? process.env.PAYMENT_SERVER_PORT ?? 5001
  )
  const port = Number.isInteger(parsedPort) && parsedPort > 0 && parsedPort < 65536 ? parsedPort : 5001

  const frontendOrigin = (
    overrides.frontendOrigin ??
    process.env.FRONTEND_ORIGIN ??
    'http://localhost:5173'
  ).trim()

  return {
    razorpayKeyId: keyId,
    razorpayKeySecret: keySecret,
    razorpayWebhookSecret: webhookSecret,
    googleScriptUrl,
    enquiryRecipientEmail,
    port,
    host: '127.0.0.1',
    frontendOrigin,
    sessionAmountPaise: SESSION_AMOUNT_PAISE,
    sessionFeeInr: SESSION_FEE_INR,
    sessionCurrency: SESSION_CURRENCY,
  }
}
