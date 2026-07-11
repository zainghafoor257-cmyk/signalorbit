import Head from 'next/head'
import { useState, useEffect } from 'react'

const SOCIAL = {
  youtube: "https://www.youtube.com/@ZaynBuriro",
  instagram: "https://www.instagram.com/zain_ali_buriro?igsh=bXNxcmt1dXkyd2hj&utm_source=qr",
  whatsapp: "https://whatsapp.com/channel/0029Vb82WLhCXC3GAv8H5Z0n",
  facebook: "https://www.facebook.com/share/1DBa25SVte/?mibextid=wwXIfr"
}

const TICKERS = [
  {pair:"XAUUSD",val:"+0.82%",up:true},
  {pair:"EURUSD",val:"+0.34%",up:true},
  {pair:"BTCUSD",val:"-0.51%",up:false},
  {pair:"GBPUSD",val:"+0.19%",up:true},
  {pair:"USDCHF",val:"-0.28%",up:false},
  {pair:"USDJPY",val:"+0.43%",up:true},
]

export default function Landing() {
  const [tick, setTick] = useState(0)

  useEffect(()=>{
    const t = setInterval(()=>setTick(p=>p+1), 3000)
    return()=>clearInterval(t)
  },[])

  return(
    <>
      <Head>
        <title>SignalOrbit — AI-Powered Trading Signals</title>
        <meta name="description" content="Professional AI trading signals, prop firm challenge tools, and real-time market analysis. Built for serious forex and gold traders."/>
        <meta name="keywords" content="trading signals, forex signals, gold signals, prop firm, FTMO, AI trading, technical analysis"/>
        <meta property="og:title" content="SignalOrbit — AI Trading Signals"/>
        <meta property="og:description" content="Professional AI-powered trading signals for serious traders. Prop firm tools, market analysis & more."/>
        <meta property="og:type" content="website"/>
        <meta name="viewport" content="width=device-width, initial-scale=1"/>
        <link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>📡</text></svg>"/>
      </Head>

      <div style={{background:"#04060e",minHeight:"100vh",fontFamily:"Inter,sans-serif",position:"relative",overflow:"hidden"}}>
        
        {/* Background effects */}
        <div style={{position:"absolute",top:-150,left:"50%",transform:"translateX(-50%)",width:600,height:600,background:"radial-gradient(circle,rgba(59,130,246,.07) 0%,transparent 65%)",pointerEvents:"none"}}/>
        <div style={{position:"absolute",inset:0,backgroundImage:"linear-gradient(rgba(59,130,246,.03) 1px,transparent 1px),linear-gradient(90deg,rgba(59,130,246,.03) 1px,transparent 1px)",backgroundSize:"40px 40px",pointerEvents:"none"}}/>

        <div style={{maxWidth:420,margin:"0 auto",padding:"36px 20px 48px",position:"relative",zIndex:1}}>

          {/* Live badge */}
          <div style={{display:"flex",justifyContent:"center",marginBottom:22}}>
            <div style={{display:"inline-flex",alignItems:"center",gap:7,background:"rgba(59,130,246,.08)",border:"1px solid rgba(59,130,246,.2)",borderRadius:20,padding:"6px 14px"}}>
              <div style={{width:6,height:6,background:"#3b82f6",borderRadius:"50%",animation:"pulse 2s ease-in-out infinite"}}/>
              <span style={{fontSize:11,fontWeight:600,color:"#60a5fa",letterSpacing:".5px",textTransform:"uppercase"}}>Live AI Signals Active</span>
            </div>
          </div>

          {/* Logo */}
          <div style={{textAlign:"center",marginBottom:20}}>
            <div style={{width:56,height:56,background:"linear-gradient(135deg,#3b82f6,#8b5cf6)",borderRadius:15,display:"flex",alignItems:"center",justifyContent:"center",fontSize:26,margin:"0 auto 12px",boxShadow:"0 8px 28px rgba(59,130,246,.3)"}}>📡</div>
            <div style={{fontFamily:"Space Grotesk,sans-serif",fontSize:30,fontWeight:800,color:"#f8fafc",letterSpacing:"-.5px",marginBottom:5}}>
              Signal<span style={{color:"#3b82f6"}}>Orbit</span>
            </div>
            <div style={{fontSize:13,color:"#475569",lineHeight:1.6,maxWidth:300,margin:"0 auto"}}>
              Professional AI trading signals & prop firm tools for serious traders
            </div>
          </div>

          {/* Ticker */}
          <div style={{background:"rgba(13,17,30,.8)",border:"1px solid rgba(255,255,255,.06)",borderRadius:12,padding:"10px 14px",marginBottom:22,overflow:"hidden"}}>
            <div style={{display:"flex",gap:14,alignItems:"center",overflowX:"auto",scrollbarWidth:"none"}}>
              {TICKERS.map((t,i)=>(
                <div key={i} style={{display:"flex",alignItems:"center",gap:6,flexShrink:0}}>
                  <span style={{fontSize:11,fontWeight:600,color:"#64748b",fontFamily:"Space Grotesk,sans-serif"}}>{t.pair}</span>
                  <span style={{fontSize:11,fontWeight:700,color:t.up?"#4ade80":"#f87171",fontFamily:"Space Grotesk,sans-serif"}}>{t.val}</span>
                  {i<TICKERS.length-1&&<span style={{color:"#1e293b",fontSize:11}}>|</span>}
                </div>
              ))}
            </div>
          </div>

          {/* Stats */}
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:1,background:"rgba(255,255,255,.05)",borderRadius:14,overflow:"hidden",marginBottom:22,border:"1px solid rgba(255,255,255,.06)"}}>
            {[["14K+","Traders","#3b82f6"],["78%","Accuracy","#4ade80"],["24/7","AI Active","#a78bfa"]].map(([v,l,c])=>(
              <div key={l} style={{background:"rgba(13,17,30,.9)",padding:"14px 8px",textAlign:"center"}}>
                <div style={{fontFamily:"Space Grotesk,sans-serif",fontSize:19,fontWeight:700,color:c,marginBottom:2}}>{v}</div>
                <div style={{fontSize:9,color:"#334155",textTransform:"uppercase",letterSpacing:".5px"}}>{l}</div>
              </div>
            ))}
          </div>

          {/* Features */}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:22}}>
            {[
              {icon:"📊",title:"AI Signals",sub:"Entry, SL & TP",col:"rgba(59,130,246,.12)"},
              {icon:"🏦",title:"Prop Firm",sub:"Challenge tools",col:"rgba(34,197,94,.1)"},
              {icon:"🎯",title:"Trade Plan",sub:"Growth roadmap",col:"rgba(139,92,246,.1)"},
              {icon:"📰",title:"Live News",sub:"Auto-updated",col:"rgba(234,179,8,.1)"},
            ].map(f=>(
              <div key={f.title} style={{background:"rgba(13,17,30,.8)",border:"1px solid rgba(255,255,255,.06)",borderRadius:11,padding:"12px",display:"flex",alignItems:"center",gap:9}}>
                <div style={{width:34,height:34,borderRadius:9,background:f.col,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,flexShrink:0}}>{f.icon}</div>
                <div>
                  <div style={{fontSize:12,fontWeight:600,color:"#e2e8f0",marginBottom:2}}>{f.title}</div>
                  <div style={{fontSize:10,color:"#334155"}}>{f.sub}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Signal Preview */}
          <div style={{background:"rgba(13,17,30,.9)",border:"1px solid rgba(59,130,246,.2)",borderRadius:14,padding:15,marginBottom:22}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12}}>
              <div>
                <div style={{fontFamily:"Space Grotesk,sans-serif",fontSize:16,fontWeight:700,color:"#f1f5f9"}}>XAUUSD <span style={{fontSize:11,color:"#334155",fontFamily:"Inter,sans-serif",fontWeight:400}}>· 3m</span></div>
                <div style={{fontSize:10,color:"#475569",marginTop:2}}>📐 Ascending trendline bounce</div>
              </div>
              <div style={{display:"flex",alignItems:"center",gap:5,background:"rgba(34,197,94,.1)",border:"1px solid rgba(34,197,94,.2)",color:"#4ade80",fontSize:10,fontWeight:700,padding:"4px 10px",borderRadius:20}}>
                <div style={{width:5,height:5,background:"#4ade80",borderRadius:"50%"}}/>
                BUY
              </div>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:9,marginBottom:10}}>
              {[["Entry","4,121.50","#e2e8f0"],["Stop Loss","4,094.00","#f87171"],["Take Profit","4,175.00","#4ade80"],["Lot Size","0.18","#e2e8f0"],["Risk","0.5%","#fbbf24"],["R:R","1 : 2.0","#a78bfa"]].map(([l,v,c])=>(
                <div key={l}>
                  <div style={{fontSize:9,color:"#1e293b",textTransform:"uppercase",letterSpacing:".5px",marginBottom:3}}>{l}</div>
                  <div style={{fontSize:13,fontWeight:700,fontFamily:"Space Grotesk,sans-serif",color:c}}>{v}</div>
                </div>
              ))}
            </div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:5}}>
              <span style={{fontSize:10,color:"#334155"}}>Signal Confidence</span>
              <span style={{fontSize:11,fontWeight:600,color:"#4ade80"}}>HIGH · 78%</span>
            </div>
            <div style={{background:"rgba(255,255,255,.05)",borderRadius:20,height:4,overflow:"hidden"}}>
              <div style={{height:"100%",width:"78%",borderRadius:20,background:"linear-gradient(90deg,#4ade80,#22c55e)"}}/>
            </div>
          </div>

          {/* Get Started Button */}
          <a href="/dashboard" style={{display:"flex",alignItems:"center",justifyContent:"center",gap:8,width:"100%",background:"linear-gradient(135deg,#2563eb,#7c3aed)",color:"#fff",border:"none",padding:"14px",borderRadius:11,fontSize:14,fontWeight:700,cursor:"pointer",fontFamily:"Space Grotesk,sans-serif",letterSpacing:".2px",marginBottom:20,textDecoration:"none",boxShadow:"0 8px 24px rgba(59,130,246,.25)"}}>
            🚀 Get Started — It&apos;s Free
          </a>

          {/* Social Section */}
          <div style={{background:"rgba(13,17,30,.8)",border:"1px solid rgba(255,255,255,.06)",borderRadius:14,padding:"16px 16px 8px",marginBottom:16}}>
            <div style={{fontSize:12,color:"#475569",textAlign:"center",marginBottom:14,lineHeight:1.6}}>
              <strong style={{color:"#94a3b8"}}>Follow SignalOrbit</strong> for daily signals,<br/>market analysis & trading tips
            </div>
            {[
              {href:SOCIAL.youtube,icon:"▶",label:"Subscribe on YouTube",sub:"Daily signals & video analysis",bg:"rgba(255,0,0,.06)",bc:"rgba(255,0,0,.15)",col:"#ff6b6b",ibg:"rgba(255,0,0,.12)"},
              {href:SOCIAL.instagram,icon:"◈",label:"Follow on Instagram",sub:"Charts, setups & market views",bg:"rgba(225,48,108,.06)",bc:"rgba(225,48,108,.15)",col:"#e1306c",ibg:"rgba(225,48,108,.12)"},
              {href:SOCIAL.facebook,icon:"f",label:"Follow on Facebook",sub:"Community & trading discussions",bg:"rgba(24,119,242,.06)",bc:"rgba(24,119,242,.15)",col:"#5a9ff5",ibg:"rgba(24,119,242,.12)"},
              {href:SOCIAL.whatsapp,icon:"✆",label:"Join WhatsApp Channel",sub:"Instant signal alerts & updates",bg:"rgba(37,211,102,.06)",bc:"rgba(37,211,102,.15)",col:"#25d366",ibg:"rgba(37,211,102,.12)"},
            ].map(s=>(
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer"
                style={{display:"flex",alignItems:"center",gap:11,width:"100%",padding:"12px 14px",borderRadius:10,fontSize:13,fontWeight:600,cursor:"pointer",marginBottom:8,border:`1px solid ${s.bc}`,background:s.bg,color:s.col,textDecoration:"none",transition:"all .2s"}}>
                <div style={{width:34,height:34,borderRadius:9,background:s.ibg,display:"flex",alignItems:"center",justifyContent:"center",fontSize:15,flexShrink:0,fontWeight:700}}>{s.icon}</div>
                <div style={{flex:1}}>
                  <div style={{fontSize:13,fontWeight:600,lineHeight:1}}>{s.label}</div>
                  <div style={{fontSize:10,opacity:.7,marginTop:3,fontWeight:400}}>{s.sub}</div>
                </div>
                <span style={{fontSize:14,opacity:.6}}>→</span>
              </a>
            ))}
          </div>

          {/* Disclaimer */}
          <div style={{fontSize:10,color:"#1e293b",textAlign:"center",lineHeight:1.7}}>
            ⚠️ Not financial advice · Educational purposes only<br/>
            Trading involves significant risk of loss · <a href="/terms" style={{color:"#334155"}}>Terms</a> · <a href="/privacy" style={{color:"#334155"}}>Privacy</a>
          </div>

        </div>

        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@600;700;800&display=swap');
          @keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.5;transform:scale(1.3)} }
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body { background: #04060e; }
          ::-webkit-scrollbar { display: none; }
        `}</style>
      </div>
    </>
  )
}
