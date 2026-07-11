import { votePost } from '../../../lib/db'
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  const { postId, voterEmail, voteType } = req.body
  try { const result = await votePost(postId, voterEmail, voteType); return res.status(200).json({ success: true, result }) }
  catch (err) { return res.status(500).json({ error: err.message }) }
}