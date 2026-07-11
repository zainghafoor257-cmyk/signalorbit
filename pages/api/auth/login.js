import { loginUser } from '../../../lib/db'
const attempts = new Map()
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  const { email, password } = req.body
  if (!email || !password) return res.status(400).json({ error: 'Missing fields' })
  const key = email.toLowerCase()
  const now = Date.now()
  const att = attempts.get(key) || { count: 0, reset: now + 15 * 60 * 1000, locked: false }
  if (now > att.reset) { att.count = 0; att.locked = false; att.reset = now + 15 * 60 * 1000 }
  if (att.locked) return res.status(429).json({ error: 'Account locked. Try again in 15 minutes.' })
  try {
    const user = await loginUser({ email, password })
    att.count = 0; attempts.set(key, att)
    return res.status(200).json({ success: true, user })
  } catch (err) {
    att.count++
    if (att.count >= 5) att.locked = true
    attempts.set(key, att)
    return res.status(401).json({ error: 'Wrong email or password' })
  }
}