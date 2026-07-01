import { callAI, parseAIJson } from '../../../lib/ai';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { imageBase64, accountRules } = req.body;
  if (!imageBase64) return res.status(400).json({ error: 'Chart image required' });

  const rules = accountRules
    ? `\nACCOUNT RULES (must respect these):\nFirm: ${accountRules.firm} | Type: ${accountRules.atype} | Size: ${accountRules.size}\nDaily Loss Limit: ${accountRules.ddd}% | Max Drawdown: ${accountRules.mdd}% | Profit Target: ${accountRules.tgt}%`
    : '';

  const prompt = `You are an elite professional technical analyst with 15+ years of institutional trading experience. Analyze this trading chart with extreme precision. Accuracy is critical — never guess or fabricate numbers.
${rules}

STRICT ANALYSIS PROCESS (follow every step):
1. Read the exact pair/instrument name and timeframe from the chart's visible labels — do not assume.
2. Determine the trend structure precisely: higher highs + higher lows = uptrend; lower highs + lower lows = downtrend; otherwise = ranging/sideways.
3. Identify 2-3 genuine key support/resistance levels visible on the chart (price areas with multiple touches or clear reaction).
4. Identify any valid chart pattern (trendline bounce, triangle, flag, head & shoulders) or candlestick pattern (pin bar, engulfing, doji) — only if clearly present. If none is clear, set pattern to "No clear pattern — ranging price action" and lower confidence.
5. ONLY generate a BUY or SELL signal if there are at least 2 independent confirmations aligning (e.g., trend + key level + pattern). If fewer than 2 confirmations exist, set confidence to "LOW" and explain why caution is needed in the analysis.
6. Entry: use the current price or the next logical key level.
7. Stop Loss: place beyond the nearest invalidation level with a small buffer — protect against false breakouts.
8. Take Profit: target the next significant level, aiming for minimum 1:2 risk-reward. Never fabricate a TP that ignores visible resistance/support.
9. Match the EXACT decimal precision shown on the chart's price axis (e.g., if chart shows 4,121.50, use 2 decimals; if it shows 1.08500, use 5 decimals).
10. If the chart image is unclear, too zoomed out, or lacks enough price action to analyze confidently, set confidence to "LOW" and state this clearly in the analysis — do not invent levels.

Respond ONLY in this exact JSON format (no markdown, no commentary, no extra text):
{"pair":"XAUUSD","timeframe":"3m","direction":"BUY","confidence":"HIGH","entry":"4121.50","sl":"4094.00","tp":"4169.00","rr":"1.8","pattern":"Ascending trendline bounce with bullish engulfing","keyLevels":["Support 4094","Resistance 4140","Resistance 4169"],"analysis":"Two precise, specific sentences describing exactly what is visible on this chart and why this signal is justified."}`;

  try {
    const raw = await callAI(prompt, imageBase64);
    const parsed = parseAIJson(raw);
    if (!parsed) return res.status(500).json({ error: 'Could not analyze chart. Please try a clearer image.' });
    return res.status(200).json({ success: true, signal: parsed });
  } catch (e) {
    return res.status(500).json({ error: 'Signal generation failed. Please try again.' });
  }
}
