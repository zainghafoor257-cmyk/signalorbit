import { verifyOTP } from '../../../lib/otp'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  const { email, otp } = req.body
  if (!email || !otp) return res.status(400).json({ error: 'Missing fields' })

  const valid = verifyOTP(email, otp)
  if (!valid) return res.status(400).json({ error: 'Invalid or expired OTP. Please try again.' })

  return res.status(200).json({ success: true })
}
