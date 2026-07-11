import { loginUser } from '../../../lib/db'

const loginAttempts = new Map()

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  const { email, password } = req.body
  if (!email || !password) return res.status(400).json({ error: 'Missing fields' })

  // Rate limit login attempts
  const key = email.toLowerCase()
  const now = Date.now()
  const attempts = loginAttempts.get(key) || { count: 0, reset: now + 15 * 60 * 1000, locked: false }
  if (now > attempts.reset) { attempts.count = 0; attempts.locked = false; attempts.reset = now + 15 * 60 * 1000 }
  if (attempts.locked) return res.status(429).json({ error: 'Account temporarily locked. Try again in 15 minutes.' })

  try {
    const user = await loginUser({ email, password })
    attempts.count = 0
    loginAttempts.set(key, attempts)
    return res.status(200).json({ success: true, user })
  } catch (err) {
    attempts.count++
    if (attempts.count >= 5) attempts.locked = true
    loginAttempts.set(key, attempts)
    return res.status(401).json({ error: 'Wrong email or password' })
  }
}
