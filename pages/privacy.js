import Head from 'next/head'
export default function Privacy() {
  return (
    <div style={{maxWidth:600,margin:"0 auto",padding:"32px 20px",fontFamily:"Inter,sans-serif",color:"#cbd5e1",background:"#060810",minHeight:"100vh"}}>
      <Head><title>Privacy Policy — SignalOrbit</title></Head>
      <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:28}}>
        <div style={{width:32,height:32,background:"linear-gradient(135deg,#3b82f6,#8b5cf6)",borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",fontSize:15}}>📡</div>
        <div style={{fontFamily:"Space Grotesk,sans-serif",fontSize:18,fontWeight:700,color:"#f8fafc"}}>Signal<span style={{color:"#3b82f6"}}>Orbit</span></div>
      </div>
      <h1 style={{fontSize:22,fontWeight:700,color:"#f1f5f9",marginBottom:6}}>Privacy Policy</h1>
      <p style={{fontSize:11,color:"#334155",marginBottom:24}}>Last updated: June 2026</p>
      {[
        ["1. Data We Collect","We collect your name, email address, username, and profile picture when you create an account. We also store your prop firm account details, trade logs, community posts, and notification preferences."],
        ["2. How We Use Your Data","Your data is used to provide and improve our services, send verification emails, display your profile and posts in the community, and maintain your trading history. We do not sell your data to third parties."],
        ["3. Data Security","Your password is encrypted using bcrypt hashing. API keys are stored as environment variables and never exposed to users. We use Supabase for secure database storage with row-level security."],
        ["4. Email Communications","We send OTP verification emails via Brevo. We do not send marketing emails without consent. You may receive notifications related to your account activity."],
        ["5. Third-Party Services","We use Supabase (database), Brevo (email), Vercel (hosting), and Anthropic (AI analysis). Each has their own privacy policy governing their services."],
        ["6. Data Retention","Account data is retained as long as your account is active. You may request deletion of your account and associated data by contacting us."],
        ["7. Cookies","We use minimal session cookies for authentication purposes only. We do not use tracking or advertising cookies."],
        ["8. Your Rights","You have the right to access, correct, or delete your personal data. Contact us through the platform to exercise these rights."],
        ["9. Changes","We may update this policy periodically. Continued use of the platform constitutes acceptance of the updated policy."]
      ].map(([title,content])=>(
        <div key={title} style={{marginBottom:20}}>
          <h3 style={{fontSize:13,fontWeight:600,color:"#e2e8f0",marginBottom:6}}>{title}</h3>
          <p style={{fontSize:12,color:"#64748b",lineHeight:1.7}}>{content}</p>
        </div>
      ))}
    </div>
  )
}