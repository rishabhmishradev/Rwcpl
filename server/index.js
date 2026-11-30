import { createApp } from './app.js'

const { app, config } = createApp()

if (!config.razorpayKeyId || !config.razorpayKeySecret) {
  console.warn(
    '[Payment Server] Warning: RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET is not set in .env. Endpoints will reject payment requests until configured.'
  )
}

// Bind strictly to loopback interface (127.0.0.1), never 0.0.0.0
app.listen(config.port, config.host, () => {
  console.log(
    `[Payment Server] NIRMAAN GURUKUL payment API listening on http://${config.host}:${config.port}`
  )
})
