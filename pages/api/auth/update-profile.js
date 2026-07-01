import { updateUser } from '../../../lib/db'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  const { email, name, pic } = req.body
  if (!email) return res.status(400).json({ error: 'Missing email' })

  try {
    const updates = {}
    if (name) updates.name = name
    if (pic !== undefined) updates.pic = pic
    const user = await updateUser(email, updates)
    return res.status(200).json({ success: true, user })
  } catch (err) {
    return res.status(500).json({ error: err.message })
  }
}
