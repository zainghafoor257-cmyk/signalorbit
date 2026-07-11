export async function sendOTPEmail({ toEmail, toName, otp }) {
  const BREVO_KEY = process.env.BREVO_API_KEY
  if (!BREVO_KEY) throw new Error('No Brevo key')
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'api-key': BREVO_KEY },
    body: JSON.stringify({
      sender: { name: 'SignalOrbit', email: 'zainghafoor257@gmail.com' },
      to: [{ email: toEmail, name: toName }],
      subject: 'Your SignalOrbit Verification Code',
      htmlContent: `<div style="background:#060810;padding:32px;font-family:Arial,sans-serif;max-width:480px;margin:0 auto;border-radius:16px"><h1 style="color:#f1f5f9;text-align:center;font-size:22px">Signal<span style="color:#3b82f6">Orbit</span></h1><div style="background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);border-radius:12px;padding:24px;text-align:center;margin-top:20px"><p style="color:#94a3b8;margin-bottom:16px">Hi ${toName}, your verification code:</p><div style="font-size:36px;font-weight:700;letter-spacing:10px;color:#3b82f6;font-family:monospace;padding:16px;background:rgba(59,130,246,.1);border-radius:8px;display:inline-block">${otp}</div><p style="color:#475569;font-size:12px;margin-top:16px">Expires in 10 minutes. Do not share.</p></div><p style="color:#334155;font-size:11px;text-align:center;margin-top:16px">Not financial advice. Educational purposes only.</p></div>`
    })
  })
  if (!res.ok) throw new Error('Email failed')
  return true
}