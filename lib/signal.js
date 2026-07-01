const ANTHROPIC_KEY = process.env.ANTHROPIC_API_KEY

async function callClaude(prompt, imageBase64 = null) {
  if (!ANTHROPIC_KEY) throw new Error('No Anthropic key')

  const content = imageBase64
    ? [
        { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: imageBase64 } },
        { type: 'text', text: prompt }
      ]
    : prompt

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': ANTHROPIC_KEY,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: 1500,
      messages: [{ role: 'user', content }]
    })
  })

  const data = await res.json()
  if (data.error) throw new Error(data.error.message)
  return data.content?.[0]?.text || ''
}

function parseJSON(raw) {
  try {
    return JSON.parse(raw.replace(/```json|```/g, '').trim())
  } catch {
    return null
  }
}

export async function generatePropSignal({ imageBase64, account }) {
  const numSize = parseInt(account.size.replace(/\D/g, ''))
  const riskAmount = Math.round(numSize * 0.005)
  const dailyLimit = (numSize * parseFloat(account.ddd) / 100).toFixed(0)
  const maxLimit = (numSize * parseFloat(account.mdd) / 100).toFixed(0)

  const prompt = `You are a professional prop firm trader with 10+ years of experience. Analyze this trading chart with extreme precision.

FUNDED ACCOUNT RULES:
- Firm: ${account.firm} | Type: ${account.atype} | Account Size: ${account.size}
- Daily Loss Limit: ${account.ddd}% = $${dailyLimit} (MUST NOT exceed this)
- Maximum Drawdown: ${account.mdd}% = $${maxLimit} (MUST NOT exceed this)
- Profit Target: ${account.tgt}% to pass challenge

STRICT ANALYSIS PROTOCOL:
1. Read the EXACT trading pair and timeframe from chart labels — do not guess
2. Identify market structure: Higher Highs/Higher Lows (uptrend) or Lower Highs/Lower Lows (downtrend)
3. Mark 3 key support and resistance levels from the chart
4. Identify specific candlestick or chart pattern (must be clearly visible)
5. Only generate signal if AT LEAST 2 confirmations align (e.g., trendline + candlestick pattern)
6. If chart is unclear or no clear setup exists, set confidence to "LOW" and explain why
7. Stop Loss: place BEYOND nearest key structural level with adequate buffer
8. Take Profit: target next major key level, minimum 1:2 Risk-Reward Ratio
9. Lot size calculation: Risk exactly 0.5% of account = $${riskAmount} on this trade
10. Use the EXACT same decimal places as shown on the chart price axis

IMPORTANT: Never fabricate price levels. Only use levels clearly visible on the chart.

Respond ONLY with this exact JSON structure (no markdown, no extra text):
{
  "pair": "XAUUSD",
  "timeframe": "3m",
  "direction": "BUY",
  "confidence": "HIGH",
  "entry": "4121.50",
  "sl": "4094.00",
  "tp": "4175.00",
  "lotSize": "0.18",
  "riskPercent": "0.5",
  "riskAmount": "${riskAmount}",
  "rr": "2.0",
  "pattern": "Ascending trendline bounce + Bullish engulfing",
  "keyLevels": ["Support: 4094", "Resistance: 4140", "Resistance: 4175"],
  "analysis": "Price has respected the ascending trendline with a bullish engulfing candle forming at key 4094 support. Entry at 4121.50 with SL below the trendline at 4094 keeps risk within daily loss limits, targeting resistance at 4175 for a clean 1:2.0 R:R."
}`

  const raw = await callClaude(prompt, imageBase64)
  const parsed = parseJSON(raw)
  if (!parsed) throw new Error('Could not parse signal')
  return parsed
}

export async function generateFreeSignal({ imageBase64 }) {
  const prompt = `You are an expert technical analyst. Analyze this trading chart with maximum precision.

ANALYSIS PROTOCOL:
1. Identify the EXACT trading pair and timeframe from chart text/labels
2. Determine market structure and trend direction
3. Locate 2-3 key support and resistance levels (only clearly visible ones)
4. Identify specific chart or candlestick patterns
5. Only signal on HIGH probability setups with multiple confirmations
6. Stop Loss: beyond nearest key structural level
7. Take Profit: minimum 1:2 Risk-Reward targeting next key level
8. Match exact decimal precision shown on chart

IMPORTANT: If no clear high-probability setup exists, set confidence to "LOW".

Respond ONLY with this JSON (no markdown):
{
  "pair": "XAUUSD",
  "timeframe": "3m",
  "direction": "BUY",
  "confidence": "HIGH",
  "entry": "4121.50",
  "sl": "4094.00",
  "tp": "4169.00",
  "rr": "1.8",
  "pattern": "Ascending trendline + Bullish pin bar",
  "keyLevels": ["Support: 4094", "Resistance: 4140", "Resistance: 4169"],
  "analysis": "Price testing ascending trendline support at 4094 with a bullish pin bar rejecting lower prices. Structure remains bullish above trendline with clear target at resistance 4169 offering 1:1.8 R:R."
}`

  const raw = await callClaude(prompt, imageBase64)
  const parsed = parseJSON(raw)
  if (!parsed) throw new Error('Could not parse signal')
  return parsed
}

export async function generateTradingPlan({ capital, goal }) {
  const multiplier = (parseInt(goal) / parseInt(capital)).toFixed(1)
  const prompt = `A forex/commodity trader wants to grow their account from $${capital} to $${goal} (${multiplier}x growth). 

Create a realistic, professional trading growth plan. Consider compound growth and realistic win rates.

Respond ONLY with this JSON (no markdown):
{
  "monthlyGrowth": "8",
  "months": "18",
  "riskPerTrade": "1.5",
  "tradesPerWeek": "8",
  "winRateNeeded": "55",
  "dailyGoal": "0.4",
  "weeklyGoal": "2.0",
  "maxDailyLoss": "3",
  "advice": "Maintain strict 1.5% risk per trade with minimum 1:2 R:R on every setup. Journal every trade and review weekly — pattern recognition improves win rate over time."
}`

  const raw = await callClaude(prompt)
  const parsed = parseJSON(raw)
  if (!parsed) throw new Error('Could not parse plan')
  return parsed
}

export async function generateNews() {
  const now = new Date()
  const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })

  const prompt = `Generate 8 realistic professional trading news headlines for today (${now.toDateString()}).

Rules:
- ONLY trading-relevant news (forex pairs, gold, crypto, stocks, indices)
- Similar style to TradingView or Bloomberg Markets
- Include specific price levels and percentage moves
- Must sound authentic and current
- Mix of different asset classes

Respond ONLY as JSON array (no markdown):
[
  {"tag": "gold", "label": "GOLD", "text": "Gold surges 0.8% to $2,342 as Fed rate cut expectations rise — bulls eye $2,360 resistance", "time": "${timeStr}"},
  {"tag": "forex", "label": "FOREX", "text": "EUR/USD breaks above 1.0850 on weak US CPI data — DXY falls 0.5% to 104.20", "time": "14 min ago"},
  {"tag": "crypto", "label": "CRYPTO", "text": "Bitcoin holds $67,400 after ETF inflows hit $380M — next resistance at $68,500", "time": "27 min ago"},
  {"tag": "forex", "label": "FOREX", "text": "GBP/USD climbs to 1.2745 as UK inflation beats expectations at 3.2%", "time": "41 min ago"},
  {"tag": "stocks", "label": "STOCKS", "text": "S&P 500 futures up 0.3% pre-market — Nvidia leads tech rally ahead of earnings", "time": "55 min ago"},
  {"tag": "gold", "label": "GOLD", "text": "Silver tests $28.50 resistance — breakout could target $30 zone, analysts say", "time": "1h ago"},
  {"tag": "crypto", "label": "CRYPTO", "text": "Ethereum consolidates at $3,180 support — traders watch for breakout above $3,250", "time": "1.5h ago"},
  {"tag": "forex", "label": "FOREX", "text": "USD/JPY retreats to 149.20 after BOJ intervention warnings from Finance Ministry", "time": "2h ago"}
]`

  const raw = await callClaude(prompt)
  const parsed = parseJSON(raw)
  if (!Array.isArray(parsed)) throw new Error('Could not parse news')
  return parsed
}
