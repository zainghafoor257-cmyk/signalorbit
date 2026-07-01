// Simple OTP store — works with Vercel serverless
const otpStore = new Map()

export function storeOTP(email, otp) {
  otpStore.set(email.toLowerCase(), {
    otp,
    expires: Date.now() + 10 * 60 * 1000 // 10 minutes
  })
}

export function verifyOTP(email, otp) {
  const stored = otpStore.get(email.toLowerCase())
  if (!stored) return false
  if (Date.now() > stored.expires) {
    otpStore.delete(email.toLowerCase())
    return false
  }
  if (stored.otp !== otp) return false
  otpStore.delete(email.toLowerCase())
  return true
}

export function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString()
}
