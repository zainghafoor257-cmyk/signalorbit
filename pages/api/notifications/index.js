import { getNotifications, markNotificationsRead } from '../../../lib/db'
export default async function handler(req, res) {
  if (req.method === 'GET') {
    const { email } = req.query
    try { const notifications = await getNotifications(email); return res.status(200).json({ success: true, notifications }) }
    catch (err) { return res.status(500).json({ error: err.message }) }
  }
  if (req.method === 'POST') {
    const { email } = req.body
    try { await markNotificationsRead(email); return res.status(200).json({ success: true }) }
    catch (err) { return res.status(500).json({ error: err.message }) }
  }
  return res.status(405).json({ error: 'Method not allowed' })
}