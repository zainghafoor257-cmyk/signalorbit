const ANTHROPIC_KEY = process.env.ANTHROPIC_API_KEY

async function callClaude(prompt, imageBase64 = null) {
  if (!ANTHROPIC_KEY) throw new Error('No API key')
  const content = imageBase64
    ? [{ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: imageBase64 } }, { type: 'text', text: prompt }]
    : prompt
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-api-key': ANTHROPIC_KEY, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: 'claude-sonnet-4-6', max_tokens: 1200, messages: [{ role: 'user', content }] })
  })
  const data = await res.json()
  if (data.error) throw new Error(data.error.message)
  return data.content?.[0]?.text || ''
}

function pj(raw) {
  try { return JSON.parse(raw.replace(/```json|```/g, '').trim()) } catch { return null }
}

export async function generatePropSignal({ imageBase64, account }) {
  const numSize = parseInt(account.size.replace(/\D/g, ''))
  const riskAmount = Math.round(numSize * 0.005)
  const prompt = `You are a professional prop firm trader. Analyze this chart carefully.
ACCOUNT: ${account.firm} | ${account.atype} | ${account.size} | Daily DD: ${account.ddd}% | Max DD: ${account.mdd}% | Target: ${account.tgt}%
1. Read pair+timeframe EXACTLY from chart labels
2. Identify trend structure
3. Find 3 key S/R levels
4. Identify pattern (trendline bounce, engulfing, pin bar etc)
5. Signal only when 2+ confirmations align
6. SL beyond nearest key level, TP minimum 1:2 R:R
7. Lot size: 0.5% risk = $${riskAmount}
8. Match exact decimals from chart
Respond ONLY in JSON: {"pair":"XAUUSD","timeframe":"3m","direction":"BUY","confidence":"HIGH","entry":"4121.50","sl":"4094.00","tp":"4175.00","lotSize":"0.18","riskPercent":"0.5","riskAmount":"${riskAmount}","rr":"2.0","pattern":"Ascending trendline bounce","keyLevels":["Support 4094","Resistance 4140","Resistance 4175"],"analysis":"Two precise sentences about chart setup and prop firm rule compliance."}`
  const raw = await callClaude(prompt, imageBase64)
  const parsed = pj(raw)
  if (!parsed) throw new Error('Parse failed')
  return parsed
}

export async function generateFreeSignal({ imageBase64 }) {
  const prompt = `Expert technical analyst. Analyze this chart precisely.
1. Read pair+timeframe from labels exactly
2. Identify trend structure
3. Find key S/R levels
4. Identify pattern
5. Signal only on high-probability setups
6. SL beyond key level, TP minimum 1:2 R:R
7. Match exact decimal places from chart
Respond ONLY in JSON: {"pair":"XAUUSD","timeframe":"3m","direction":"BUY","confidence":"HIGH","entry":"4121.50","sl":"4094.00","tp":"4169.00","rr":"1.8","pattern":"Ascending trendline bounce","keyLevels":["Support 4094","Resistance 4140","Resistance 4169"],"analysis":"Two clear professional sentences about the chart setup."}`
  const raw = await callClaude(prompt, imageBase64)
  const parsed = pj(raw)
  if (!parsed) throw new Error('Parse failed')
  return parsed
}

export async function generateTradingPlan({ capital, goal }) {
  const prompt = `Forex trader: $${capital} to $${goal}. Create realistic growth plan. Respond ONLY in JSON: {"monthlyGrowth":"8","months":"18","riskPerTrade":"1.5","tradesPerWeek":"10","winRateNeeded":"55","dailyGoal":"0.4","advice":"Two specific practical sentences."}`
  const raw = await callClaude(prompt)
  const parsed = pj(raw)
  if (!parsed) throw new Error('Parse failed')
  return parsed
}

export async function generateNews() {
  const prompt = `Generate 8 realistic professional trading news headlines for today. Only forex, gold, crypto, stocks news. TradingView style. Include specific prices and percentages. Respond ONLY as JSON array: [{"tag":"gold","label":"GOLD","text":"headline here","time":"2 min ago"},{"tag":"forex","label":"FOREX","text":"headline","time":"15 min ago"},{"tag":"crypto","label":"CRYPTO","text":"headline","time":"28 min ago"},{"tag":"forex","label":"FOREX","text":"headline","time":"42 min ago"},{"tag":"stocks","label":"STOCKS","text":"headline","time":"56 min ago"},{"tag":"gold","label":"GOLD","text":"headline","time":"1h ago"},{"tag":"crypto","label":"CRYPTO","text":"headline","time":"1.5h ago"},{"tag":"forex","label":"FOREX","text":"headline","time":"2h ago"}]`
  const raw = await callClaude(prompt)
  const parsed = pj(raw)
  if (!Array.isArray(parsed)) throw new Error('Parse failed')
  return parsed
}