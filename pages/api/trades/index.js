import { getTrades, addTrade } from '../../../lib/db'
export default async function handler(req, res) {
  if (req.method === 'GET') {
    const { email } = req.query
    try { const trades = await getTrades(email); return res.status(200).json({ success: true, trades }) }
    catch (err) { return res.status(500).json({ error: err.message }) }
  }
  if (req.method === 'POST') {
    const { email, trade } = req.body
    try { const result = await addTrade(email, trade); return res.status(201).json({ success: true, trade: result }) }
    catch (err) { return res.status(500).json({ error: err.message }) }
  }
  return res.status(405).json({ error: 'Method not allowed' })
}