import { checkUsernameAvailable, getUserByEmail } from '../../../lib/db'
import { sendOTPEmail } from '../../../lib/email'
import { storeOTP, generateOTP } from '../../../lib/otp'

// Rate limiting
const rateLimitMap = new Map()

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const { email, name, username } = req.body

  if (!email || !name || !username) {
    return res.status(400).json({ error: 'Missing required fields' })
  }

  // Rate limit: max 3 OTPs per email per 15 minutes
  const key = email.toLowerCase()
  const now = Date.now()
  const limit = rateLimitMap.get(key) || { count: 0, reset: now + 15 * 60 * 1000 }
  if (now > limit.reset) { limit.count = 0; limit.reset = now + 15 * 60 * 1000 }
  if (limit.count >= 3) {
    return res.status(429).json({ error: 'Too many OTP requests. Please wait 15 minutes.' })
  }
  limit.count++
  rateLimitMap.set(key, limit)

  try {
    // Check if email already exists
    const existing = await getUserByEmail(email)
    if (existing) return res.status(400).json({ error: 'Email already registered. Please login.' })

    // Check username
    const available = await checkUsernameAvailable(username)
    if (!available) return res.status(400).json({ error: 'Username taken. Please choose another.' })

    // Generate and store OTP
    const otp = generateOTP()
    storeOTP(email, otp)

    // Send email
    await sendOTPEmail({ toEmail: email, toName: name, otp })

    return res.status(200).json({ success: true, message: `OTP sent to ${email}` })
  } catch (err) {
    console.error('OTP error:', err)
    return res.status(500).json({ error: err.message || 'Failed to send OTP' })
  }
}
