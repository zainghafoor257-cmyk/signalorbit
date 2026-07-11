import { toggleFollow, getFollowData } from '../../../lib/db'
export default async function handler(req, res) {
  if (req.method === 'GET') {
    const { email, username } = req.query
    try { const data = await getFollowData(email, username); return res.status(200).json({ success: true, ...data }) }
    catch (err) { return res.status(500).json({ error: err.message }) }
  }
  if (req.method === 'POST') {
    const { followerEmail, followingUsername } = req.body
    try { const result = await toggleFollow(followerEmail, followingUsername); return res.status(200).json({ success: true, ...result }) }
    catch (err) { return res.status(500).json({ error: err.message }) }
  }
  return res.status(405).json({ error: 'Method not allowed' })
}