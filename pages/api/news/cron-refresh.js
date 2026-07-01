import { getSupabaseAdmin } from '../../../lib/supabase';
import { callAI, parseAIJson } from '../../../lib/ai';

// This endpoint is called automatically by Vercel Cron (configured in vercel.json)
// It refreshes trading news every 2 hours with zero manual effort
export default async function handler(req, res) {
  // Verify this is being called by Vercel Cron (security check)
  const authHeader = req.headers.authorization;
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const supabase = getSupabaseAdmin();

    const prompt = `Generate 6 realistic, professional trading news headlines in the exact style of TradingView's news feed, dated for today (June 2026). Cover only: forex pair movements, gold/silver/commodities, central bank decisions (Fed/ECB/BOE), crypto market moves, and major economic data (CPI/NFP/GDP/PPI). Each headline must be specific with real-sounding price levels and percentages. Do NOT include any non-trading topics.

Respond ONLY as a JSON array (no markdown):
[{"tag":"gold","label":"GOLD","text":"specific headline with price level"},{"tag":"forex","label":"FOREX","text":"specific headline with price level"},{"tag":"crypto","label":"CRYPTO","text":"specific headline with price level"},{"tag":"forex","label":"FOREX","text":"specific headline"},{"tag":"stocks","label":"STOCKS","text":"specific headline"},{"tag":"gold","label":"GOLD","text":"specific headline"}]`;

    const raw = await callAI(prompt);
    const parsed = parseAIJson(raw);

    if (Array.isArray(parsed)) {
      const rows = parsed.map(n => ({ tag: n.tag, label: n.label, text: n.text }));
      await supabase.from('news').insert(rows);

      // Clean up old news — keep only last 30 entries
      const { data: allNews } = await supabase.from('news').select('id').order('created_at', { ascending: false });
      if (allNews && allNews.length > 30) {
        const idsToDelete = allNews.slice(30).map(n => n.id);
        await supabase.from('news').delete().in('id', idsToDelete);
      }

      return res.status(200).json({ success: true, generated: rows.length });
    }

    return res.status(200).json({ success: false, message: 'AI generation failed, kept old news' });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
