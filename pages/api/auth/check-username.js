import { checkUsernameAvailable } from '../../../lib/db'

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' })
  const { username } = req.query
  if (!username || username.length < 3) return res.status(400).json({ error: 'Username too short' })

  try {
    const available = await checkUsernameAvailable(username)
    return res.status(200).json({ available })
  } catch (err) {
    return res.status(500).json({ error: err.message })
  }
}
