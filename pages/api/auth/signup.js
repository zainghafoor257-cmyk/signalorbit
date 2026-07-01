import { createUser, checkUsernameAvailable } from '../../../lib/db'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  const { name, email, username, password, pic } = req.body

  if (!name || !email || !username || !password) {
    return res.status(400).json({ error: 'Missing required fields' })
  }
  if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' })

  try {
    const available = await checkUsernameAvailable(username)
    if (!available) return res.status(400).json({ error: 'Username already taken' })

    const user = await createUser({ name, email, username, password, pic: pic || null })
    return res.status(201).json({ success: true, user })
  } catch (err) {
    if (err.message?.includes('unique')) return res.status(400).json({ error: 'Email already registered' })
    return res.status(500).json({ error: err.message || 'Signup failed' })
  }
}
