import crypto from 'node:crypto'
import Razorpay from 'razorpay'

/**
 * Constant-time HMAC-SHA256 verification helper for equal-length hex digests.
 */
function timingSafeHexMatch(expectedHex, providedHex) {
  if (typeof expectedHex !== 'string' || typeof providedHex !== 'string') {
    return false
  }
  const normalizedExpected = expectedHex.toLowerCase()
  const normalizedProvided = providedHex.toLowerCase()

  const a = Buffer.from(normalizedExpected, 'utf8')
  const b = Buffer.from(normalizedProvided, 'utf8')
  if (a.length === 0 || a.length !== b.length) {
    return false
  }
  return crypto.timingSafeEqual(a, b)
}

/**
 * Instantiates the official Razorpay Node SDK client using server-only credentials.
 */
export function createRazorpayClient({ keyId, keySecret }) {
  if (!keyId || !keySecret) {
    return null
  }
  return new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  })
}

/**
 * Verifies Razorpay Standard Checkout signature: HMAC_SHA256(order_id + "|" + payment_id, secret).
 */
export function verifyPaymentSignature({
  orderId,
  paymentId,
  signature,
  keySecret,
}) {
  if (!orderId || !paymentId || !signature || !keySecret) {
    return false
  }
  const expected = crypto
    .createHmac('sha256', keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex')

  return timingSafeHexMatch(expected, signature)
}

/**
 * Verifies Razorpay Webhook signature over raw JSON request bytes.
 */
export function verifyWebhookSignature({
  rawBody,
  signature,
  webhookSecret,
}) {
  if (!rawBody || !signature || !webhookSecret) {
    return false
  }
  const expected = crypto
    .createHmac('sha256', webhookSecret)
    .update(rawBody)
    .digest('hex')

  return timingSafeHexMatch(expected, signature)
}
