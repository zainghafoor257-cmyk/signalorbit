import { generateFreeSignal } from '../../../lib/signal'

export const config = { api: { bodyParser: { sizeLimit: '10mb' } } }

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  const { imageBase64 } = req.body
  if (!imageBase64) return res.status(400).json({ error: 'Missing image' })

  try {
    const signal = await generateFreeSignal({ imageBase64 })
    return res.status(200).json({ success: true, signal })
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Signal generation failed' })
  }
}
