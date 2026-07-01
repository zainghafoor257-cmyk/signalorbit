import { getPropAccounts, addPropAccount, deletePropAccount } from '../../../lib/db'
export default async function handler(req, res) {
  if (req.method === 'GET') {
    const { email } = req.query
    try { const accounts = await getPropAccounts(email); return res.status(200).json({ success: true, accounts }) }
    catch (err) { return res.status(500).json({ error: err.message }) }
  }
  if (req.method === 'POST') {
    const { email, account } = req.body
    try { const result = await addPropAccount(email, account); return res.status(201).json({ success: true, account: result }) }
    catch (err) { return res.status(500).json({ error: err.message }) }
  }
  if (req.method === 'DELETE') {
    const { id, email } = req.body
    try { await deletePropAccount(id, email); return res.status(200).json({ success: true }) }
    catch (err) { return res.status(500).json({ error: err.message }) }
  }
  return res.status(405).json({ error: 'Method not allowed' })
}