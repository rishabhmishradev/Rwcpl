const RAZORPAY_CHECKOUT_URL = 'https://checkout.razorpay.com/v1/checkout.js'

let checkoutLoaderPromise = null

/**
 * Dynamically loads the official Razorpay Standard Checkout script once.
 * Never mutates innerHTML or loads untrusted third-party origins.
 */
export function loadRazorpayCheckout() {
  if (typeof window !== 'undefined' && typeof window.Razorpay === 'function') {
    return Promise.resolve(true)
  }

  if (checkoutLoaderPromise) {
    return checkoutLoaderPromise
  }

  checkoutLoaderPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${RAZORPAY_CHECKOUT_URL}"]`)
    if (existing) {
      existing.addEventListener('load', () => resolve(true), { once: true })
      existing.addEventListener(
        'error',
        () => {
          checkoutLoaderPromise = null
          reject(new Error('Unable to load Razorpay Checkout SDK.'))
        },
        { once: true }
      )
      return
    }

    const script = document.createElement('script')
    script.src = RAZORPAY_CHECKOUT_URL
    script.async = true
    script.crossOrigin = 'anonymous'

    script.onload = () => {
      if (typeof window.Razorpay === 'function') {
        resolve(true)
      } else {
        checkoutLoaderPromise = null
        reject(new Error('Razorpay Checkout SDK initialized unexpectedly.'))
      }
    }

    script.onerror = () => {
      checkoutLoaderPromise = null
      reject(new Error('Failed to load Razorpay Checkout. Please check your network connection.'))
    }

    document.body.appendChild(script)
  })

  return checkoutLoaderPromise
}
