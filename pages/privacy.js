import Head from 'next/head'
export default function Privacy() {
  return (
    <div style={{maxWidth:600,margin:"0 auto",padding:"32px 20px",fontFamily:"Inter,sans-serif",color:"#cbd5e1",background:"#060810",minHeight:"100vh"}}>
      <Head><title>Privacy Policy — SignalOrbit</title></Head>
      <h1 style={{fontSize:22,fontWeight:700,color:"#f1f5f9",marginBottom:20}}>Privacy Policy</h1>
      <p style={{fontSize:12,color:"#64748b",lineHeight:1.8,marginBottom:12}}>We collect your name, email, and username when you create an account. Your password is encrypted using bcrypt hashing.</p>
      <p style={{fontSize:12,color:"#64748b",lineHeight:1.8,marginBottom:12}}>We use Supabase for secure database storage. We send OTP verification emails via Gmail. We do not sell your data to third parties.</p>
      <p style={{fontSize:12,color:"#64748b",lineHeight:1.8}}>© 2026 SignalOrbit. All rights reserved.</p>
    </div>
  )
}