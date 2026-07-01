import { getLatestNews, saveNews } from '../../../lib/db'
import { generateNews } from '../../../lib/signal'

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      let news = await getLatestNews()
      if (!news || news.length === 0) {
        // Generate fresh news
        const generated = await generateNews()
        news = await saveNews(generated)
      }
      return res.status(200).json({ success: true, news })
    } catch (err) {
      return res.status(500).json({ error: err.message })
    }
  }

  if (req.method === 'POST') {
    // Cron job endpoint - auto refresh news
    const cronSecret = req.headers['x-cron-secret']
    if (cronSecret !== process.env.CRON_SECRET) {
      return res.status(401).json({ error: 'Unauthorized' })
    }
    try {
      const generated = await generateNews()
      const news = await saveNews(generated)
      return res.status(200).json({ success: true, news, count: news.length })
    } catch (err) {
      return res.status(500).json({ error: err.message })
    }
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
