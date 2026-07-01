import { generateTradingPlan } from '../../../lib/signal'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  const { capital, goal } = req.body
  if (!capital || !goal) return res.status(400).json({ error: 'Missing capital or goal' })

  try {
    const plan = await generateTradingPlan({ capital, goal })
    return res.status(200).json({ success: true, plan })
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Plan generation failed' })
  }
}
