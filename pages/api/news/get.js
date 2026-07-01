import { getSupabaseAdmin } from '../../../lib/supabase';
import { callAI, parseAIJson } from '../../../lib/ai';

const NEWS_REFRESH_MS = 60 * 60 * 1000; // refresh hourly

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const supabase = getSupabaseAdmin();
    const { data: latest } = await supabase
      .from('news')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(6);

    const isStale = !latest?.length ||
      (Date.now() - new Date(latest[0].created_at).getTime() > NEWS_REFRESH_MS);

    if (!isStale) {
      return res.status(200).json({ success: true, news: latest, cached: true });
    }

    // Generate fresh TradingView-style trading news
    const prompt = `Generate 6 realistic, professional trading news headlines in the exact style of TradingView's news feed, dated for today (June 2026). Cover only: forex pair movements, gold/silver/commodities, central bank decisions (Fed/ECB/BOE), crypto market moves, and major economic data (CPI/NFP/GDP/PPI). Each headline must be specific with real-sounding price levels and percentages. Do NOT include any non-trading topics.

Respond ONLY as a JSON array (no markdown):
[{"tag":"gold","label":"GOLD","text":"specific headline with price level"},{"tag":"forex","label":"FOREX","text":"specific headline with price level"},{"tag":"crypto","label":"CRYPTO","text":"specific headline with price level"},{"tag":"forex","label":"FOREX","text":"specific headline"},{"tag":"stocks","label":"STOCKS","text":"specific headline"},{"tag":"gold","label":"GOLD","text":"specific headline"}]`;

    const raw = await callAI(prompt);
    const parsed = parseAIJson(raw);

    if (Array.isArray(parsed)) {
      const rows = parsed.map(n => ({ tag: n.tag, label: n.label, text: n.text }));
      await supabase.from('news').insert(rows);
      const { data: fresh } = await supabase
        .from('news')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(6);
      return res.status(200).json({ success: true, news: fresh, cached: false });
    }

    // Fallback to old data if AI generation fails
    return res.status(200).json({ success: true, news: latest || [], cached: true });
  } catch (e) {
    return res.status(500).json({ error: 'Failed to load news' });
  }
}
