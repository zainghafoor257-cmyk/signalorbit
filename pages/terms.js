import Head from 'next/head'
export default function Terms() {
  return (
    <div style={{maxWidth:600,margin:"0 auto",padding:"32px 20px",fontFamily:"Inter,sans-serif",color:"#cbd5e1",background:"#060810",minHeight:"100vh"}}>
      <Head><title>Terms & Conditions — SignalOrbit</title></Head>
      <h1 style={{fontSize:22,fontWeight:700,color:"#f1f5f9",marginBottom:20}}>Terms & Conditions</h1>
      <p style={{fontSize:12,color:"#64748b",lineHeight:1.8,marginBottom:12}}>SignalOrbit provides technical analysis tools for educational purposes only. Nothing on this platform constitutes financial advice.</p>
      <p style={{fontSize:12,color:"#64748b",lineHeight:1.8,marginBottom:12}}>Trading financial instruments involves substantial risk of loss. Past performance is not indicative of future results.</p>
      <p style={{fontSize:12,color:"#64748b",lineHeight:1.8,marginBottom:12}}>You are solely responsible for your own trading decisions. SignalOrbit accepts no liability for any financial losses.</p>
      <p style={{fontSize:12,color:"#64748b",lineHeight:1.8}}>© 2026 SignalOrbit. All rights reserved.</p>
    </div>
  )
}