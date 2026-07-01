export async function sendOTPEmail({ toEmail, toName, otp }) {
  const BREVO_KEY = process.env.BREVO_API_KEY
  if (!BREVO_KEY) throw new Error('No Brevo key configured')

  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'api-key': BREVO_KEY
    },
    body: JSON.stringify({
      sender: { name: 'SignalOrbit', email: 'noreply@signalorbit.io' },
      to: [{ email: toEmail, name: toName }],
      subject: 'Your SignalOrbit Verification Code',
      htmlContent: `
        <!DOCTYPE html>
        <html>
        <head><meta charset="utf-8"><meta name="viewport" content="width=device-width"/></head>
        <body style="margin:0;padding:0;background:#060810;font-family:Inter,Arial,sans-serif">
          <div style="max-width:480px;margin:0 auto;padding:32px 20px">
            <div style="text-align:center;margin-bottom:28px">
              <div style="background:linear-gradient(135deg,#3b82f6,#8b5cf6);width:52px;height:52px;border-radius:14px;display:inline-flex;align-items:center;justify-content:center;font-size:24px;margin-bottom:14px">📡</div>
              <h1 style="color:#f1f5f9;font-size:22px;font-weight:700;margin:0;letter-spacing:-0.3px">Signal<span style="color:#3b82f6">Orbit</span></h1>
            </div>
            <div style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:28px;text-align:center">
              <p style="color:#94a3b8;font-size:14px;margin:0 0 6px">Hi <strong style="color:#e2e8f0">${toName}</strong>,</p>
              <p style="color:#64748b;font-size:13px;margin:0 0 24px;line-height:1.6">Enter this verification code to complete your SignalOrbit account setup:</p>
              <div style="background:rgba(59,130,246,0.1);border:1px solid rgba(59,130,246,0.25);border-radius:12px;padding:18px 28px;display:inline-block;margin-bottom:22px">
                <span style="font-size:38px;font-weight:700;letter-spacing:12px;color:#3b82f6;font-family:monospace">${otp}</span>
              </div>
              <p style="color:#475569;font-size:12px;margin:0;line-height:1.6">This code expires in <strong>10 minutes</strong>.<br/>Never share this code with anyone.</p>
            </div>
            <div style="margin-top:20px;text-align:center">
              <p style="color:#1e293b;font-size:11px;margin:0;line-height:1.6">
                © 2026 SignalOrbit · This is an automated message, please do not reply.<br/>
                <span style="color:#0f172a">Not financial advice. For educational purposes only.</span>
              </p>
            </div>
          </div>
        </body>
        </html>
      `
    })
  })

  if (!res.ok) {
    const err = await res.text()
    throw new Error(`Email failed: ${err}`)
  }
  return true
}
