import { getPosts, createPost } from '../../../lib/db'
export default async function handler(req, res) {
  if (req.method === 'GET') {
    try { const posts = await getPosts(); return res.status(200).json({ success: true, posts }) }
    catch (err) { return res.status(500).json({ error: err.message }) }
  }
  if (req.method === 'POST') {
    const { email, text, username, user_name, pinned } = req.body
    if (!email || !text) return res.status(400).json({ error: 'Missing fields' })
    try { const post = await createPost(email, { text, username, user_name, pinned }); return res.status(201).json({ success: true, post }) }
    catch (err) { return res.status(500).json({ error: err.message }) }
  }
  return res.status(405).json({ error: 'Method not allowed' })
}