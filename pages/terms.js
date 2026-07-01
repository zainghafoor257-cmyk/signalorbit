import Head from 'next/head'
export default function Terms() {
  return (
    <div style={{maxWidth:600,margin:"0 auto",padding:"32px 20px",fontFamily:"Inter,sans-serif",color:"#cbd5e1",background:"#060810",minHeight:"100vh"}}>
      <Head><title>Terms & Conditions — SignalOrbit</title></Head>
      <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:28}}>
        <div style={{width:32,height:32,background:"linear-gradient(135deg,#3b82f6,#8b5cf6)",borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",fontSize:15}}>📡</div>
        <div style={{fontFamily:"Space Grotesk,sans-serif",fontSize:18,fontWeight:700,color:"#f8fafc"}}>Signal<span style={{color:"#3b82f6"}}>Orbit</span></div>
      </div>
      <h1 style={{fontSize:22,fontWeight:700,color:"#f1f5f9",marginBottom:6}}>Terms & Conditions</h1>
      <p style={{fontSize:11,color:"#334155",marginBottom:24}}>Last updated: June 2026</p>
      {[
        ["1. Educational Purpose Only","SignalOrbit provides technical analysis tools and market information for educational purposes only. Nothing on this platform constitutes financial advice, investment advice, or a recommendation to buy or sell any financial instrument."],
        ["2. No Financial Advice","All content, signals, analysis, and information provided by SignalOrbit is strictly for educational and informational purposes. You should not make any financial decision based solely on the information provided on this platform."],
        ["3. Risk Disclosure","Trading financial instruments including forex, commodities, cryptocurrencies, and stocks involves substantial risk of loss. Past performance is not indicative of future results. You may lose all or more than your initial investment."],
        ["4. User Responsibility","You are solely responsible for your own trading decisions. SignalOrbit and its creators accept no liability for any financial losses incurred as a result of using information provided on this platform."],
        ["5. Account Security","You are responsible for maintaining the confidentiality of your account credentials. You agree to notify us immediately of any unauthorized use of your account."],
        ["6. Community Content","Users may post market views and analysis in the Community section. These represent personal opinions only and should not be taken as financial advice. SignalOrbit does not verify the accuracy of user-generated content."],
        ["7. Prop Firm Disclaimer","SignalOrbit is not affiliated with any prop firm or funded trading program. Information about prop firm challenges is provided for educational purposes only. Results may vary."],
        ["8. Changes to Terms","We reserve the right to modify these terms at any time. Continued use of the platform constitutes acceptance of modified terms."],
        ["9. Governing Law","These terms are governed by applicable law. Any disputes shall be resolved through appropriate legal channels."],
        ["10. Contact","For questions about these terms, contact us through the platform."]
      ].map(([title,content])=>(
        <div key={title} style={{marginBottom:20}}>
          <h3 style={{fontSize:13,fontWeight:600,color:"#e2e8f0",marginBottom:6}}>{title}</h3>
          <p style={{fontSize:12,color:"#64748b",lineHeight:1.7}}>{content}</p>
        </div>
      ))}
      <div style={{marginTop:28,padding:"14px",background:"rgba(239,68,68,.07)",border:"1px solid rgba(239,68,68,.15)",borderRadius:10,fontSize:11,color:"#f87171",lineHeight:1.6,textAlign:"center",fontWeight:600}}>
        ⚠️ IMPORTANT: SignalOrbit does not provide financial advice. All signals and analysis are for educational purposes only. Never trade with money you cannot afford to lose.
      </div>
    </div>
  )
}