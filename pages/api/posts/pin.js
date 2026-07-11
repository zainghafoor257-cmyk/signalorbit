import { pinPost } from '../../../lib/db'
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  const { postId, pinned, ownerEmail } = req.body
  if (!ownerEmail || ownerEmail.toLowerCase() !== process.env.OWNER_EMAIL?.toLowerCase()) return res.status(403).json({ error: 'Not authorized' })
  try { await pinPost(postId, pinned); return res.status(200).json({ success: true }) }
  catch (err) { return res.status(500).json({ error: err.message }) }
}