import { useState, useEffect, useRef, useCallback } from 'react'
import Head from 'next/head'
import { useRouter } from 'next/router'

const OWNER_EMAIL = 'zainghafoor257@gmail.com'
const PROP_FIRMS = ["FTMO","MyForexFunds","The5ers","FundedNext","Topstep","Apex Trader","True Forex Funds","E8 Markets","Funded Trading Plus","Other"]
const ACCOUNT_TYPES = ["1-Step Challenge","2-Step Challenge","3-Step Challenge","Instant Funding"]
const ACCOUNT_SIZES = ["$2,000","$5,000","$10,000","$25,000","$50,000","$100,000","$200,000"]
const SOCIAL = {
  youtube: "https://www.youtube.com/@ZaynBuriro",
  instagram: "https://www.instagram.com/zain_ali_buriro?igsh=bXNxcmt1dXkyd2hj&utm_source=qr",
  whatsapp: "https://whatsapp.com/channel/0029Vb82WLhCXC3GAv8H5Z0n",
  facebook: "https://www.facebook.com/share/1DBa25SVte/?mibextid=wwXIfr"
}

const isOwner = (e) => e?.toLowerCase() === OWNER_EMAIL.toLowerCase()
const initials = (n) => (n||"U").split(" ").map(w=>w[0]).join("").toUpperCase().slice(0,2)
const timeAgo = (d) => { const s=Math.floor((Date.now()-new Date(d).getTime())/1000);if(s<60)return"Just now";if(s<3600)return Math.floor(s/60)+"m ago";if(s<86400)return Math.floor(s/3600)+"h ago";return Math.floor(s/86400)+"d ago" }

function calcScore(trades) {
  if(!trades.length)return{score:0,wr:0,avgRR:"0",streak:0,grade:"N/A"}
  const wins=trades.filter(t=>t.status==="profit")
  const wr=Math.round(wins.length/trades.length*100)
  const avgRR=wins.length?(wins.reduce((s,t)=>s+(parseFloat(t.rr)||2),0)/wins.length).toFixed(1):"0"
  let streak=0,cur=0
  ;[...trades].reverse().forEach(t=>{if(t.status==="profit"){cur++;streak=Math.max(streak,cur);}else cur=0;})
  const score=Math.min(100,Math.round(wr*0.5+Math.min(parseFloat(avgRR)*10,30)+Math.min(streak*5,20)))
  const grade=score>=80?"A":score>=65?"B":score>=50?"C":score>=35?"D":"F"
  return{score,wr,avgRR,streak,grade}
}

async function api(path, method="GET", body=null) {
  const opts = { method, headers: {"Content-Type":"application/json"} }
  if(body) opts.body = JSON.stringify(body)
  const res = await fetch(`/api/${path}`, opts)
  return res.json()
}

const VerifiedBadge = ({size=14}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{flexShrink:0,display:"inline-block",verticalAlign:"middle"}}>
    <path d="M12 2L14.4 4.8L18 4L18.8 7.6L22 9L20.4 12L22 15L18.8 16.4L18 20L14.4 19.2L12 22L9.6 19.2L6 20L5.2 16.4L2 15L3.6 12L2 9L5.2 7.6L6 4L9.6 4.8L12 2Z" fill="#22c55e"/>
    <path d="M8 12L10.5 14.5L16 9" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
)

export default function Dashboard() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [tab, setTab] = useState("prop")
  const [accounts, setAccounts] = useState([])
  const [trades, setTrades] = useState([])
  const [posts, setPosts] = useState([])
  const [news, setNews] = useState([])
  const [notifications, setNotifications] = useState([])
  const [showNotifs, setShowNotifs] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(()=>{
    const saved = localStorage.getItem("so_user")
    if(!saved){ router.push("/"); return }
    const u = JSON.parse(saved)
    setUser(u)
    loadData(u)
  },[])

  const loadData = async(u) => {
    setLoading(true)
    try {
      const [accsRes, tradesRes, postsRes, notifsRes, newsRes] = await Promise.all([
        api(`accounts?email=${encodeURIComponent(u.email)}`),
        api(`trades?email=${encodeURIComponent(u.email)}`),
        api("posts"),
        api(`notifications?email=${encodeURIComponent(u.email)}`),
        api("news")
      ])
      if(accsRes.success) setAccounts(accsRes.accounts)
      if(tradesRes.success) setTrades(tradesRes.trades)
      if(postsRes.success) setPosts(postsRes.posts)
      if(notifsRes.success) setNotifications(notifsRes.notifications)
      if(newsRes.success) setNews(newsRes.news)
    } catch(e) {}
    setLoading(false)
  }

  const logout = () => {
    localStorage.removeItem("so_user")
    router.push("/")
  }

  if(!user) return <div style={{background:"#04060e",height:"100vh",display:"flex",alignItems:"center",justifyContent:"center",color:"#475569",fontFamily:"Inter,sans-serif"}}>Loading...</div>

  const owner = isOwner(user.email)
  const unread = notifications.filter(n=>!n.read).length

  const TABS = [
    {k:"prop",i:"🏦",l:"Prop"},
    {k:"free",i:"📊",l:"Signal"},
    {k:"plan",i:"🎯",l:"Plan"},
    {k:"news",i:"📰",l:"News"},
    {k:"community",i:"👥",l:"Community"},
    {k:"profile",i:"⚙️",l:"Profile"},
  ]

  return(
    <>
      <Head>
        <title>Dashboard — SignalOrbit</title>
        <link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>📡</text></svg>"/>
      </Head>
      <div style={{background:"#060810",minHeight:"100vh",fontFamily:"Inter,sans-serif",maxWidth:480,margin:"0 auto",position:"relative"}}>

        {/* Nav */}
        <nav style={{background:"rgba(6,8,16,.97)",backdropFilter:"blur(20px)",borderBottom:"1px solid rgba(255,255,255,.06)",padding:"11px 15px",display:"flex",alignItems:"center",justifyContent:"space-between",position:"sticky",top:0,zIndex:300}}>
          <div style={{display:"flex",alignItems:"center",gap:7}}>
            <div style={{width:26,height:26,background:"linear-gradient(135deg,#3b82f6,#8b5cf6)",borderRadius:7,display:"flex",alignItems:"center",justifyContent:"center",fontSize:12}}>📡</div>
            <div style={{fontFamily:"Space Grotesk,sans-serif",fontSize:17,fontWeight:700,color:"#f8fafc"}}>Signal<span style={{color:"#3b82f6"}}>Orbit</span></div>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:7}}>
            <div style={{position:"relative",background:"rgba(255,255,255,.04)",border:"1px solid rgba(255,255,255,.07)",borderRadius:"50%",width:28,height:28,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",fontSize:12}} onClick={()=>setShowNotifs(!showNotifs)}>
              🔔{unread>0&&<div style={{position:"absolute",top:3,right:3,width:6,height:6,background:"#ef4444",borderRadius:"50%",border:"1.5px solid #060810"}}/>}
            </div>
            <div style={{display:"flex",alignItems:"center",gap:6,background:"rgba(255,255,255,.04)",border:"1px solid rgba(255,255,255,.07)",borderRadius:20,padding:"3px 10px 3px 3px",cursor:"pointer"}} onClick={()=>setTab("profile")}>
              <div style={{width:22,height:22,borderRadius:"50%",background:owner?"rgba(34,197,94,.15)":"rgba(59,130,246,.15)",color:owner?"#4ade80":"#60a5fa",display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,fontWeight:700,overflow:"hidden"}}>
                {user.pic?<img src={user.pic} alt="" style={{width:"100%",height:"100%",objectFit:"cover"}}/>:initials(user.name)}
              </div>
              <span style={{fontSize:11,color:"#64748b"}}>@{user.username}</span>
              {owner&&<VerifiedBadge size={12}/>}
            </div>
            <button style={{background:"none",border:"none",color:"#334155",cursor:"pointer",fontSize:11,fontFamily:"Inter,sans-serif",padding:"4px 6px"}} onClick={logout}>Exit</button>
          </div>

          {/* Notifs panel */}
          {showNotifs&&(
            <div style={{position:"absolute",top:50,right:10,width:280,background:"rgba(10,14,24,.98)",backdropFilter:"blur(20px)",border:"1px solid rgba(255,255,255,.07)",borderRadius:13,zIndex:400,maxHeight:320,overflowY:"auto",boxShadow:"0 16px 32px rgba(0,0,0,.6)"}}>
              <div style={{padding:"11px 13px",borderBottom:"1px solid rgba(255,255,255,.05)",fontSize:12,fontWeight:600,color:"#e2e8f0",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                Notifications
                <button style={{background:"none",border:"none",color:"#3b82f6",fontSize:10,cursor:"pointer",fontFamily:"Inter,sans-serif"}} onClick={async()=>{await api("notifications","POST",{email:user.email});setNotifications(p=>p.map(n=>({...n,read:true})));setShowNotifs(false)}}>Mark read</button>
              </div>
              {notifications.length===0?<div style={{padding:20,textAlign:"center",fontSize:11,color:"#334155"}}>No notifications yet</div>:notifications.map(n=>(
                <div key={n.id} style={{padding:"10px 13px",borderBottom:"1px solid rgba(255,255,255,.03)",display:"flex",gap:8,alignItems:"flex-start",background:n.read?"":"rgba(59,130,246,.04)"}}>
                  <span>{n.icon}</span>
                  <div><div style={{fontSize:11,color:"#94a3b8",lineHeight:1.5}} dangerouslySetInnerHTML={{__html:n.text}}/><div style={{fontSize:9,color:"#1e293b",marginTop:2}}>{timeAgo(n.created_at)}</div></div>
                </div>
              ))}
            </div>
          )}
        </nav>

        {/* Tabs */}
        <div style={{background:"rgba(6,8,16,.97)",backdropFilter:"blur(20px)",borderBottom:"1px solid rgba(255,255,255,.06)",display:"flex",overflowX:"auto",scrollbarWidth:"none",position:"sticky",top:50,zIndex:200}}>
          {TABS.map(t=>(
            <button key={t.k} onClick={()=>{setTab(t.k);setShowNotifs(false)}} style={{flex:"none",padding:"11px 12px",fontSize:10,fontWeight:600,color:tab===t.k?"#3b82f6":"#334155",border:"none",background:"none",cursor:"pointer",borderBottom:tab===t.k?"2px solid #3b82f6":"2px solid transparent",display:"flex",alignItems:"center",gap:4,whiteSpace:"nowrap",textTransform:"uppercase",letterSpacing:".3px",fontFamily:"Inter,sans-serif"}}>
              {t.i} {t.l}
            </button>
          ))}
        </div>

        {/* Content */}
        <div style={{padding:"14px 13px 40px"}} onClick={()=>showNotifs&&setShowNotifs(false)}>
          {tab==="prop"&&<PropTab user={user} owner={owner} accounts={accounts} setAccounts={setAccounts} trades={trades} setTrades={setTrades}/>}
          {tab==="free"&&<FreeTab/>}
          {tab==="plan"&&<PlanTab trades={trades}/>}
          {tab==="news"&&<NewsTab news={news} setNews={setNews}/>}
          {tab==="community"&&<CommunityTab user={user} owner={owner} posts={posts} setPosts={setPosts}/>}
          {tab==="profile"&&<ProfileTab user={user} setUser={setUser} owner={owner} posts={posts} onLogout={logout} social={SOCIAL}/>}
        </div>

        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@600;700;800&display=swap');
          * { box-sizing: border-box; margin: 0; padding: 0; }
          ::-webkit-scrollbar { width: 3px; } ::-webkit-scrollbar-thumb { background: #1e293b; border-radius: 3px; }
        `}</style>
      </div>
    </>
  )
}

// ── PROP TAB ─────────────────────────────────────────────────────────────────
function PropTab({user,owner,accounts,setAccounts,trades,setTrades}) {
  const [view,setView]=useState("list")
  const [sel,setSel]=useState(null)
  const [form,setForm]=useState({firm:"FTMO",atype:"2-Step Challenge",size:"$10,000",ddd:"5",mdd:"10",tgt:"10"})
  const [img,setImg]=useState(null)
  const [imgB64,setImgB64]=useState(null)
  const [sig,setSig]=useState(null)
  const [loading,setLoading]=useState(false)
  const [result,setResult]=useState(null)
  const c=calcScore(trades)
  const sc=c.score>=80?"#4ade80":c.score>=60?"#fbbf24":"#f87171"

  const loadImg=(file)=>{if(!file)return;const r=new FileReader();r.onload=e=>{setImg(e.target.result);setImgB64(e.target.result.split(",")[1])};r.readAsDataURL(file)}
  useEffect(()=>{const fn=e=>{const i=e.clipboardData?.items;if(!i)return;for(const x of i){if(x.type.startsWith("image/")){loadImg(x.getAsFile());return}}};window.addEventListener("paste",fn);return()=>window.removeEventListener("paste",fn)},[])
  const handlePaste=async()=>{try{const items=await navigator.clipboard.read();for(const item of items){const t=item.types.find(t=>t.startsWith("image/"));if(t){const b=await item.getType(t);loadImg(new File([b],"p.png",{type:t}));return}}alert("No image in clipboard.")}catch{alert("Use file upload or drag & drop.")}}

  const saveAcc=async()=>{const res=await api("accounts","POST",{email:user.email,account:form});if(res.success)setAccounts(p=>[...p,res.account]);setView("list")}
  const delAcc=async(id)=>{await api("accounts","DELETE",{id,email:user.email});setAccounts(p=>p.filter(a=>a.id!==id));if(sel?.id===id)setSel(null)}

  const genSig=async()=>{
    if(!imgB64||!sel)return
    setLoading(true)
    const res=await api("signal/prop","POST",{imageBase64:imgB64,account:sel})
    if(res.success){setSig(res.signal);setView("signal")}
    else alert("Error: "+res.error)
    setLoading(false)
  }

  const logTrade=async()=>{
    if(!sig||!result)return
    const ns=parseInt(sel.size.replace(/\D/g,""))
    const pnl=result==="profit"?ns*0.005*parseFloat(sig.rr):-ns*0.005
    const res=await api("trades","POST",{email:user.email,trade:{pair:sig.pair,direction:sig.direction,pnl:Math.round(pnl*100)/100,rr:parseFloat(sig.rr),status:result}})
    if(res.success)setTrades(p=>[res.trade,...p])
    setResult(null);setView("list");setSig(null);setImg(null);setImgB64(null)
  }

  const card = (children, extra={}) => <div style={{background:"rgba(13,17,30,.7)",border:"1px solid rgba(255,255,255,.05)",borderRadius:13,padding:14,marginBottom:10,...extra}}>{children}</div>

  if(view==="add") return(
    <div>
      <div style={{display:"flex",alignItems:"center",marginBottom:14}}><button style={{background:"none",border:"none",color:"#3b82f6",cursor:"pointer",fontSize:17,marginRight:7,padding:0}} onClick={()=>setView("list")}>←</button><div style={{fontFamily:"Space Grotesk,sans-serif",fontSize:16,fontWeight:700,color:"#f1f5f9"}}>Add Account</div></div>
      {card(<>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
          {[["Prop Firm","firm",PROP_FIRMS,"select"],["Account Type","atype",ACCOUNT_TYPES,"select"],["Account Size","size",ACCOUNT_SIZES,"select"],["Daily DD %","ddd",null,"number"],["Max DD %","mdd",null,"number"],["Profit Target %","tgt",null,"number"]].map(([l,k,opts,type])=>(
            <div key={k} style={{gridColumn:k==="tgt"?"1/-1":"auto"}}>
              <div style={{fontSize:10,fontWeight:500,color:"#334155",marginBottom:4,textTransform:"uppercase",letterSpacing:".4px"}}>{l}</div>
              {type==="select"?
                <select value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})} style={{width:"100%",background:"rgba(0,0,0,.3)",border:"1px solid rgba(255,255,255,.06)",color:"#e2e8f0",padding:"8px 9px",borderRadius:7,fontSize:12,fontFamily:"Inter,sans-serif",outline:"none"}}>
                  {opts.map(o=><option key={o}>{o}</option>)}
                </select>:
                <input type="number" placeholder={l} value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})} style={{width:"100%",background:"rgba(0,0,0,.3)",border:"1px solid rgba(255,255,255,.06)",color:"#e2e8f0",padding:"8px 9px",borderRadius:7,fontSize:12,fontFamily:"Inter,sans-serif",outline:"none"}}/>
              }
            </div>
          ))}
        </div>
        <button onClick={saveAcc} style={{width:"100%",background:"linear-gradient(135deg,#2563eb,#7c3aed)",color:"#fff",border:"none",padding:12,borderRadius:10,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"Inter,sans-serif",marginTop:13}}>Save Account →</button>
      </>)}
    </div>
  )

  if(view==="signal"&&sig) return(
    <div>
      <div style={{display:"flex",alignItems:"center",marginBottom:14}}><button style={{background:"none",border:"none",color:"#3b82f6",cursor:"pointer",fontSize:17,marginRight:7,padding:0}} onClick={()=>setView("list")}>←</button><div><div style={{fontFamily:"Space Grotesk,sans-serif",fontSize:16,fontWeight:700,color:"#f1f5f9"}}>Analysis Result</div><div style={{fontSize:11,color:"#334155"}}>{sel?.firm} · {sel?.size}</div></div></div>
      {card(<>
        <div style={{background:"rgba(0,0,0,.3)",border:"1px solid rgba(255,255,255,.06)",borderRadius:11,padding:14,marginBottom:10}}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:11}}>
            <div><span style={{fontFamily:"Space Grotesk,sans-serif",fontSize:16,fontWeight:700,color:"#f1f5f9"}}>{sig.pair}</span> <span style={{fontSize:11,color:"#334155"}}>{sig.timeframe}</span></div>
            <div style={{display:"flex",gap:5,alignItems:"center"}}>
              {sig.confidence&&<span style={{fontSize:9,padding:"2px 7px",borderRadius:4,fontWeight:700,background:sig.confidence==="HIGH"?"rgba(34,197,94,.1)":"rgba(234,179,8,.1)",color:sig.confidence==="HIGH"?"#4ade80":"#fbbf24",border:`1px solid ${sig.confidence==="HIGH"?"rgba(34,197,94,.2)":"rgba(234,179,8,.2)"}`}}>{sig.confidence}</span>}
              <span style={{fontSize:9,padding:"2px 8px",borderRadius:20,fontWeight:700,border:"1px solid",background:sig.direction==="BUY"?"rgba(34,197,94,.1)":"rgba(239,68,68,.1)",color:sig.direction==="BUY"?"#4ade80":"#f87171",borderColor:sig.direction==="BUY"?"rgba(34,197,94,.2)":"rgba(239,68,68,.2)"}}>{sig.direction}</span>
            </div>
          </div>
          {sig.pattern&&<div style={{fontSize:10,color:"#60a5fa",background:"rgba(59,130,246,.08)",border:"1px solid rgba(59,130,246,.15)",borderRadius:5,padding:"2px 8px",display:"inline-block",marginBottom:9}}>📐 {sig.pattern}</div>}
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:9,marginBottom:10}}>
            {[["Entry",sig.entry,"#e2e8f0"],["Stop Loss",sig.sl,"#f87171"],["Take Profit",sig.tp,"#4ade80"],["Lot Size",sig.lotSize,"#67e8f9"],["Risk",`${sig.riskPercent}% · $${sig.riskAmount}`,"#fbbf24"],["R:R",`1:${sig.rr}`,"#a78bfa"]].map(([l,v,c])=>(
              <div key={l}><div style={{fontSize:9,color:"#1e293b",textTransform:"uppercase",letterSpacing:".6px",marginBottom:2}}>{l}</div><div style={{fontSize:13,fontWeight:700,fontFamily:"Space Grotesk,sans-serif",color:c}}>{v}</div></div>
            ))}
          </div>
          {sig.keyLevels&&<div style={{display:"flex",flexWrap:"wrap",gap:4,marginBottom:9}}>{sig.keyLevels.map((l,i)=><span key={i} style={{fontSize:9,background:"rgba(139,92,246,.08)",color:"#c4b5fd",border:"1px solid rgba(139,92,246,.15)",padding:"2px 7px",borderRadius:4}}>{l}</span>)}</div>}
          <div style={{fontSize:11,color:"#64748b",lineHeight:1.7,borderTop:"1px solid rgba(255,255,255,.04)",paddingTop:10}}>{sig.analysis}</div>
        </div>
        <div style={{background:"rgba(0,0,0,.2)",border:"1px solid rgba(255,255,255,.04)",borderRadius:7,padding:"8px 10px",fontSize:10,color:"#1e293b",lineHeight:1.6,marginBottom:10}}>⚠️ Educational purposes only. Not financial advice. Always verify before executing.</div>
        <div style={{fontSize:10,color:"#334155",marginBottom:7}}>Log trade result:</div>
        <div style={{display:"flex",gap:7}}>
          <button onClick={()=>setResult("profit")} style={{flex:1,padding:9,borderRadius:9,cursor:"pointer",fontFamily:"Inter,sans-serif",fontSize:11,fontWeight:600,border:`2px solid ${result==="profit"?"#22c55e":"rgba(255,255,255,.06)"}`,background:result==="profit"?"rgba(34,197,94,.1)":"rgba(0,0,0,.2)",color:result==="profit"?"#4ade80":"#334155"}}>✅ Profit</button>
          <button onClick={()=>setResult("loss")} style={{flex:1,padding:9,borderRadius:9,cursor:"pointer",fontFamily:"Inter,sans-serif",fontSize:11,fontWeight:600,border:`2px solid ${result==="loss"?"#ef4444":"rgba(255,255,255,.06)"}`,background:result==="loss"?"rgba(239,68,68,.1)":"rgba(0,0,0,.2)",color:result==="loss"?"#f87171":"#334155"}}>❌ Loss</button>
        </div>
        {result&&<button onClick={logTrade} style={{width:"100%",background:"linear-gradient(135deg,#2563eb,#7c3aed)",color:"#fff",border:"none",padding:11,borderRadius:10,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"Inter,sans-serif",marginTop:8}}>Save to History →</button>}
      </>)}
    </div>
  )

  return(
    <div>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:13}}>
        <div style={{fontFamily:"Space Grotesk,sans-serif",fontSize:16,fontWeight:700,color:"#f1f5f9"}}>Prop Firm</div>
        <button onClick={()=>setView("add")} style={{background:"rgba(59,130,246,.1)",color:"#60a5fa",border:"1px solid rgba(59,130,246,.2)",padding:"5px 12px",borderRadius:7,fontSize:11,fontWeight:600,cursor:"pointer",fontFamily:"Inter,sans-serif"}}>+ Add Account</button>
      </div>
      {trades.length>=2&&(
        <div style={{background:"linear-gradient(135deg,rgba(59,130,246,.07),rgba(139,92,246,.05))",border:"1px solid rgba(59,130,246,.12)",borderRadius:13,padding:13,marginBottom:10}}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:11}}>
            <div><div style={{fontSize:12,fontWeight:600,color:"#e2e8f0"}}>Consistency Score</div><div style={{fontSize:10,color:"#334155",marginTop:2}}>{trades.length} trades logged</div></div>
            <div style={{width:56,height:56,borderRadius:"50%",background:c.score>=80?"rgba(34,197,94,.12)":c.score>=60?"rgba(234,179,8,.12)":"rgba(239,68,68,.12)",border:`2px solid ${sc}`,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}}>
              <div style={{fontFamily:"Space Grotesk,sans-serif",fontSize:20,fontWeight:700,color:sc,lineHeight:1}}>{c.score}</div>
              <div style={{fontSize:8,color:sc,textTransform:"uppercase",letterSpacing:".5px",marginTop:2}}>{c.grade}</div>
            </div>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:6,marginBottom:10}}>
            {[["Win Rate",c.wr+"%","#4ade80"],["Avg R:R","1:"+c.avgRR,"#a78bfa"],["Streak",c.streak+"W","#fbbf24"]].map(([l,v,col])=>(
              <div key={l} style={{background:"rgba(0,0,0,.2)",borderRadius:7,padding:"8px 9px"}}>
                <div style={{fontSize:13,fontWeight:700,fontFamily:"Space Grotesk,sans-serif",color:col}}>{v}</div>
                <div style={{fontSize:9,color:"#334155",textTransform:"uppercase",letterSpacing:".3px",marginTop:1}}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      )}
      {accounts.length===0&&card(<div style={{textAlign:"center",padding:"20px 14px"}}><div style={{fontSize:30,marginBottom:9}}>🏦</div><div style={{fontSize:11,color:"#334155",marginBottom:13,lineHeight:1.6}}>Add your funded account to get personalized signals.</div><button onClick={()=>setView("add")} style={{width:"100%",background:"linear-gradient(135deg,#2563eb,#7c3aed)",color:"#fff",border:"none",padding:11,borderRadius:10,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"Inter,sans-serif"}}>Add First Account</button></div>)}
      {accounts.map(a=>(
        <div key={a.id} onClick={()=>setSel(a)} style={{background:"rgba(0,0,0,.2)",border:`1px solid ${sel?.id===a.id?"rgba(59,130,246,.3)":"rgba(255,255,255,.05)"}`,borderRadius:11,padding:12,marginBottom:7,display:"flex",alignItems:"center",gap:10,cursor:"pointer",background:sel?.id===a.id?"rgba(59,130,246,.03)":"rgba(0,0,0,.2)"}}>
          <div style={{width:36,height:36,borderRadius:8,background:"rgba(59,130,246,.1)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:15,flexShrink:0,border:"1px solid rgba(59,130,246,.15)"}}>🏦</div>
          <div style={{flex:1}}>
            <div style={{fontSize:12,fontWeight:600,color:"#e2e8f0"}}>{a.firm}</div>
            <div style={{fontSize:10,color:"#334155",marginTop:1}}>{a.size} · {a.atype}</div>
            <div style={{fontSize:10,color:"#334155"}}>DD {a.ddd}% · Max {a.mdd}% · Target {a.tgt}%</div>
          </div>
          <div style={{display:"flex",gap:5,alignItems:"center"}}>
            <span style={{fontSize:9,padding:"2px 8px",borderRadius:20,fontWeight:700,border:"1px solid",background:"rgba(59,130,246,.1)",color:"#60a5fa",borderColor:"rgba(59,130,246,.2)"}}>Active</span>
            <button onClick={e=>{e.stopPropagation();delAcc(a.id)}} style={{background:"rgba(239,68,68,.08)",color:"#f87171",border:"1px solid rgba(239,68,68,.15)",padding:"5px 9px",borderRadius:7,fontSize:11,cursor:"pointer",fontFamily:"Inter,sans-serif"}}>✕</button>
          </div>
        </div>
      ))}
      {sel&&card(<>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:11}}>
          <div style={{fontSize:12,fontWeight:600,color:"#e2e8f0"}}>Upload Chart — {sel.firm}</div>
          <span style={{fontSize:9,padding:"2px 8px",borderRadius:20,fontWeight:700,border:"1px solid rgba(234,179,8,.2)",background:"rgba(234,179,8,.1)",color:"#fbbf24"}}>{sel.size}</span>
        </div>
        <div style={{border:"1.5px dashed rgba(255,255,255,.07)",borderRadius:10,padding:"20px 13px",textAlign:"center",cursor:"pointer",background:"rgba(0,0,0,.2)",position:"relative"}} onDragOver={e=>{e.preventDefault()}} onDrop={e=>{e.preventDefault();loadImg(e.dataTransfer.files[0])}}>
          <div style={{fontSize:24,marginBottom:7}}>📈</div>
          <div style={{fontSize:12,fontWeight:500,color:"#475569",marginBottom:2}}>{img?"✓ Chart loaded":"Drop chart here or click to upload"}</div>
          <div style={{fontSize:10,color:"#1e293b"}}>PNG · JPG · WebP · Any broker</div>
          <input type="file" accept="image/*" onChange={e=>loadImg(e.target.files[0])} style={{position:"absolute",inset:0,opacity:0,cursor:"pointer",width:"100%",height:"100%"}}/>
        </div>
        <button onClick={handlePaste} style={{width:"100%",background:"rgba(0,0,0,.2)",border:"1px dashed rgba(255,255,255,.06)",color:"#334155",padding:8,borderRadius:8,fontSize:11,cursor:"pointer",fontFamily:"Inter,sans-serif",marginTop:6,display:"flex",alignItems:"center",justifyContent:"center",gap:5}}>📋 Paste from Clipboard (Ctrl+V)</button>
        {img&&<img src={img} style={{width:"100%",borderRadius:8,border:"1px solid rgba(255,255,255,.05)",marginTop:9,maxHeight:160,objectFit:"cover"}} alt="chart"/>}
        {loading&&<div style={{display:"flex",alignItems:"center",gap:7,padding:"14px 0",color:"#334155",fontSize:11,justifyContent:"center"}}><div style={{width:13,height:13,border:"2px solid rgba(255,255,255,.06)",borderTopColor:"#3b82f6",borderRadius:"50%",animation:"spin .7s linear infinite"}}/>Analyzing chart...</div>}
        <button onClick={genSig} disabled={!img||loading} style={{width:"100%",background:"linear-gradient(135deg,#2563eb,#7c3aed)",color:"#fff",border:"none",padding:11,borderRadius:10,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"Inter,sans-serif",marginTop:10,opacity:!img||loading?.4:1}}>{loading?"Analyzing...":"Generate Analysis →"}</button>
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </>)}
      {trades.length>0&&card(<>
        <div style={{fontSize:12,fontWeight:600,color:"#e2e8f0",marginBottom:10}}>Trade History</div>
        {trades.slice(0,10).map(t=>(
          <div key={t.id} style={{display:"flex",alignItems:"center",gap:9,padding:"9px 0",borderBottom:"1px solid rgba(255,255,255,.03)"}}>
            <div style={{width:28,height:28,borderRadius:7,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,flexShrink:0,background:t.status==="profit"?"rgba(34,197,94,.1)":"rgba(239,68,68,.1)"}}>{t.status==="profit"?"✅":"❌"}</div>
            <div><div style={{fontSize:12,fontWeight:600,color:"#e2e8f0"}}>{t.pair} · {t.direction}</div><div style={{fontSize:9,color:"#1e293b",marginTop:1}}>{timeAgo(t.created_at)}</div></div>
            <div style={{marginLeft:"auto",fontSize:12,fontWeight:700,fontFamily:"Space Grotesk,sans-serif",color:t.pnl>0?"#4ade80":"#f87171"}}>{t.pnl>0?"+":"-"}${Math.abs(t.pnl).toFixed(2)}</div>
          </div>
        ))}
      </>)}
    </div>
  )
}

function FreeTab() {
  const [img,setImg]=useState(null)
  const [imgB64,setImgB64]=useState(null)
  const [sig,setSig]=useState(null)
  const [loading,setLoading]=useState(false)
  const loadImg=(file)=>{if(!file)return;const r=new FileReader();r.onload=e=>{setImg(e.target.result);setImgB64(e.target.result.split(",")[1])};r.readAsDataURL(file)}
  useEffect(()=>{const fn=e=>{const i=e.clipboardData?.items;if(!i)return;for(const x of i){if(x.type.startsWith("image/")){loadImg(x.getAsFile());return}}};window.addEventListener("paste",fn);return()=>window.removeEventListener("paste",fn)},[])
  const handlePaste=async()=>{try{const items=await navigator.clipboard.read();for(const item of items){const t=item.types.find(t=>t.startsWith("image/"));if(t){const b=await item.getType(t);loadImg(new File([b],"p.png",{type:t}));return}}alert("No image.")}catch{alert("Use file upload.")}}
  const analyze=async()=>{if(!imgB64)return;setLoading(true);const res=await api("signal/free","POST",{imageBase64:imgB64});if(res.success)setSig(res.signal);setLoading(false)}
  const card=(children)=><div style={{background:"rgba(13,17,30,.7)",border:"1px solid rgba(255,255,255,.05)",borderRadius:13,padding:14,marginBottom:10}}>{children}</div>
  return(
    <div>
      <div style={{fontFamily:"Space Grotesk,sans-serif",fontSize:16,fontWeight:700,color:"#f1f5f9",marginBottom:2}}>Signal Generator</div>
      <div style={{fontSize:11,color:"#334155",marginBottom:13}}>Upload any chart — instant AI technical analysis</div>
      {card(<>
        <div style={{border:"1.5px dashed rgba(255,255,255,.07)",borderRadius:10,padding:"20px 13px",textAlign:"center",cursor:"pointer",background:"rgba(0,0,0,.2)",position:"relative"}} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();loadImg(e.dataTransfer.files[0])}}>
          <div style={{fontSize:24,marginBottom:7}}>📊</div>
          <div style={{fontSize:12,fontWeight:500,color:"#475569",marginBottom:2}}>{img?"✓ Chart loaded":"Drop chart here or click to upload"}</div>
          <div style={{fontSize:10,color:"#1e293b"}}>Any pair · Any timeframe · Any broker</div>
          <input type="file" accept="image/*" onChange={e=>loadImg(e.target.files[0])} style={{position:"absolute",inset:0,opacity:0,cursor:"pointer",width:"100%",height:"100%"}}/>
        </div>
        <button onClick={handlePaste} style={{width:"100%",background:"rgba(0,0,0,.2)",border:"1px dashed rgba(255,255,255,.06)",color:"#334155",padding:8,borderRadius:8,fontSize:11,cursor:"pointer",fontFamily:"Inter,sans-serif",marginTop:6,display:"flex",alignItems:"center",justifyContent:"center",gap:5}}>📋 Paste from Clipboard (Ctrl+V)</button>
        {img&&<img src={img} style={{width:"100%",borderRadius:8,border:"1px solid rgba(255,255,255,.05)",marginTop:9,maxHeight:160,objectFit:"cover"}} alt="chart"/>}
        {loading&&<div style={{display:"flex",alignItems:"center",gap:7,padding:"14px 0",color:"#334155",fontSize:11,justifyContent:"center"}}><div style={{width:13,height:13,border:"2px solid rgba(255,255,255,.06)",borderTopColor:"#3b82f6",borderRadius:"50%",animation:"spin .7s linear infinite"}}/>Analyzing...</div>}
        <button onClick={analyze} disabled={!img||loading} style={{width:"100%",background:"linear-gradient(135deg,#2563eb,#7c3aed)",color:"#fff",border:"none",padding:11,borderRadius:10,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"Inter,sans-serif",marginTop:10,opacity:!img||loading?.4:1}}>{loading?"Analyzing...":"Get Analysis →"}</button>
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </>)}
      {sig&&card(<>
        <div style={{background:"rgba(0,0,0,.3)",border:"1px solid rgba(255,255,255,.06)",borderRadius:11,padding:14}}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:11}}>
            <div><span style={{fontFamily:"Space Grotesk,sans-serif",fontSize:16,fontWeight:700,color:"#f1f5f9"}}>{sig.pair}</span> <span style={{fontSize:11,color:"#334155"}}>{sig.timeframe}</span></div>
            <div style={{display:"flex",gap:5}}>
              {sig.confidence&&<span style={{fontSize:9,padding:"2px 7px",borderRadius:4,fontWeight:700,background:sig.confidence==="HIGH"?"rgba(34,197,94,.1)":"rgba(234,179,8,.1)",color:sig.confidence==="HIGH"?"#4ade80":"#fbbf24",border:`1px solid ${sig.confidence==="HIGH"?"rgba(34,197,94,.2)":"rgba(234,179,8,.2)"}`}}>{sig.confidence}</span>}
              <span style={{fontSize:9,padding:"2px 8px",borderRadius:20,fontWeight:700,border:"1px solid",background:sig.direction==="BUY"?"rgba(34,197,94,.1)":"rgba(239,68,68,.1)",color:sig.direction==="BUY"?"#4ade80":"#f87171",borderColor:sig.direction==="BUY"?"rgba(34,197,94,.2)":"rgba(239,68,68,.2)"}}>{sig.direction}</span>
            </div>
          </div>
          {sig.pattern&&<div style={{fontSize:10,color:"#60a5fa",background:"rgba(59,130,246,.08)",border:"1px solid rgba(59,130,246,.15)",borderRadius:5,padding:"2px 8px",display:"inline-block",marginBottom:9}}>📐 {sig.pattern}</div>}
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:9,marginBottom:10}}>
            {[["Entry",sig.entry,"#e2e8f0"],["Stop Loss",sig.sl,"#f87171"],["Take Profit",sig.tp,"#4ade80"]].map(([l,v,c])=>(
              <div key={l}><div style={{fontSize:9,color:"#1e293b",textTransform:"uppercase",letterSpacing:".6px",marginBottom:2}}>{l}</div><div style={{fontSize:13,fontWeight:700,fontFamily:"Space Grotesk,sans-serif",color:c}}>{v}</div></div>
            ))}
          </div>
          <div style={{marginBottom:9}}><div style={{fontSize:9,color:"#1e293b",textTransform:"uppercase",letterSpacing:".6px",marginBottom:2}}>R:R Ratio</div><div style={{fontSize:13,fontWeight:700,fontFamily:"Space Grotesk,sans-serif",color:"#a78bfa"}}>1:{sig.rr}</div></div>
          {sig.keyLevels&&<div style={{display:"flex",flexWrap:"wrap",gap:4,marginBottom:9}}>{sig.keyLevels.map((l,i)=><span key={i} style={{fontSize:9,background:"rgba(139,92,246,.08)",color:"#c4b5fd",border:"1px solid rgba(139,92,246,.15)",padding:"2px 7px",borderRadius:4}}>{l}</span>)}</div>}
          <div style={{fontSize:11,color:"#64748b",lineHeight:1.7,borderTop:"1px solid rgba(255,255,255,.04)",paddingTop:10}}>{sig.analysis}</div>
        </div>
        <div style={{background:"rgba(0,0,0,.2)",border:"1px solid rgba(255,255,255,.04)",borderRadius:7,padding:"8px 10px",fontSize:10,color:"#1e293b",lineHeight:1.6,marginTop:9}}>⚠️ Educational only. Not financial advice. Verify and manage risk.</div>
      </>)}
    </div>
  )
}

function PlanTab({trades}) {
  const [cap,setCap]=useState("")
  const [goal,setGoal]=useState("")
  const [plan,setPlan]=useState(null)
  const [loading,setLoading]=useState(false)
  const profits=trades.filter(t=>t.status==="profit")
  const totalPnl=trades.reduce((s,t)=>s+parseFloat(t.pnl||0),0)
  const wr=trades.length?Math.round(profits.length/trades.length*100):0
  const gen=async()=>{if(!cap||!goal)return;setLoading(true);const res=await api("signal/plan","POST",{capital:cap,goal});if(res.success)setPlan(res.plan);setLoading(false)}
  const progress=plan?Math.min(100,Math.round(parseInt(cap)/parseInt(goal)*100)):0
  const card=(children,extra={})=><div style={{background:"rgba(13,17,30,.7)",border:"1px solid rgba(255,255,255,.05)",borderRadius:13,padding:14,marginBottom:10,...extra}}>{children}</div>
  return(
    <div>
      <div style={{fontFamily:"Space Grotesk,sans-serif",fontSize:16,fontWeight:700,color:"#f1f5f9",marginBottom:2}}>Trade Planner</div>
      <div style={{fontSize:11,color:"#334155",marginBottom:13}}>Enter capital & goal — AI builds your roadmap</div>
      {trades.length>0&&card(<>
        <div style={{fontSize:12,fontWeight:600,color:"#e2e8f0",marginBottom:10}}>Performance</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
          {[["Win Rate",wr+"%",wr>=55?"#4ade80":wr>=45?"#fbbf24":"#f87171"],["Total P&L",(totalPnl>=0?"+":"-")+"$"+Math.abs(totalPnl).toFixed(0),totalPnl>=0?"#4ade80":"#f87171"],["Wins",profits.length,"#4ade80"],["Losses",trades.length-profits.length,"#f87171"]].map(([l,v,c])=>(
            <div key={l} style={{background:"rgba(0,0,0,.2)",border:"1px solid rgba(255,255,255,.05)",borderRadius:9,padding:10}}>
              <div style={{fontSize:9,color:"#334155",textTransform:"uppercase",letterSpacing:".4px",marginBottom:2}}>{l}</div>
              <div style={{fontSize:17,fontWeight:700,fontFamily:"Space Grotesk,sans-serif",color:c}}>{v}</div>
            </div>
          ))}
        </div>
      </>)}
      {card(<>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:10}}>
          <div><div style={{fontSize:10,color:"#334155",marginBottom:4,textTransform:"uppercase",letterSpacing:".4px"}}>Current ($)</div><input type="number" placeholder="1000" value={cap} onChange={e=>setCap(e.target.value)} style={{width:"100%",background:"rgba(0,0,0,.3)",border:"1px solid rgba(255,255,255,.06)",color:"#e2e8f0",padding:"8px 9px",borderRadius:7,fontSize:12,fontFamily:"Inter,sans-serif",outline:"none"}}/></div>
          <div><div style={{fontSize:10,color:"#334155",marginBottom:4,textTransform:"uppercase",letterSpacing:".4px"}}>Target ($)</div><input type="number" placeholder="10000" value={goal} onChange={e=>setGoal(e.target.value)} style={{width:"100%",background:"rgba(0,0,0,.3)",border:"1px solid rgba(255,255,255,.06)",color:"#e2e8f0",padding:"8px 9px",borderRadius:7,fontSize:12,fontFamily:"Inter,sans-serif",outline:"none"}}/></div>
        </div>
        {loading&&<div style={{display:"flex",alignItems:"center",gap:7,padding:"10px 0",color:"#334155",fontSize:11,justifyContent:"center"}}><div style={{width:13,height:13,border:"2px solid rgba(255,255,255,.06)",borderTopColor:"#3b82f6",borderRadius:"50%",animation:"spin .7s linear infinite"}}/>Building roadmap...</div>}
        <button onClick={gen} disabled={!cap||!goal||loading} style={{width:"100%",background:"linear-gradient(135deg,#2563eb,#7c3aed)",color:"#fff",border:"none",padding:11,borderRadius:10,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"Inter,sans-serif",opacity:!cap||!goal||loading?.4:1}}>{loading?"Building...":"Build My Roadmap →"}</button>
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </>)}
      {plan&&card(<>
        <div style={{fontSize:12,fontWeight:600,color:"#e2e8f0",marginBottom:11}}>Growth Roadmap</div>
        <div style={{marginBottom:12}}>
          <div style={{display:"flex",justifyContent:"space-between",fontSize:10,color:"#334155",marginBottom:4}}><span>${parseInt(cap).toLocaleString()}</span><span>Goal: ${parseInt(goal).toLocaleString()}</span></div>
          <div style={{background:"rgba(255,255,255,.05)",borderRadius:20,height:6,overflow:"hidden"}}><div style={{height:"100%",width:`${progress}%`,borderRadius:20,background:"linear-gradient(90deg,#2563eb,#7c3aed)"}}/></div>
          <div style={{fontSize:9,color:"#1e293b",marginTop:3,textAlign:"right"}}>{progress}% reached</div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:11}}>
          {[["Monthly Growth","+"+plan.monthlyGrowth+"%","#3b82f6"],["Time to Goal",plan.months+" months","#3b82f6"],["Risk/Trade",plan.riskPerTrade+"%","#fbbf24"],["Trades/Week",plan.tradesPerWeek,"#3b82f6"]].map(([l,v,c])=>(
            <div key={l} style={{background:"rgba(0,0,0,.2)",border:"1px solid rgba(255,255,255,.05)",borderRadius:9,padding:10}}>
              <div style={{fontSize:9,color:"#334155",textTransform:"uppercase",letterSpacing:".4px",marginBottom:2}}>{l}</div>
              <div style={{fontSize:17,fontWeight:700,fontFamily:"Space Grotesk,sans-serif",color:c}}>{v}</div>
            </div>
          ))}
        </div>
        <div style={{background:"rgba(59,130,246,.05)",border:"1px solid rgba(59,130,246,.1)",borderRadius:9,padding:"11px 12px"}}>
          <div style={{fontSize:9,color:"#1e293b",textTransform:"uppercase",letterSpacing:".5px",marginBottom:4}}>Analysis</div>
          <div style={{fontSize:11,color:"#64748b",lineHeight:1.7}}>{plan.advice}</div>
        </div>
      </>)}
    </div>
  )
}

function NewsTab({news,setNews}) {
  const [filter,setFilter]=useState("all")
  const [loading,setLoading]=useState(false)
  const filtered=filter==="all"?news:news.filter(n=>n.tag===filter)
  const refresh=async()=>{setLoading(true);const res=await api("news");if(res.success)setNews(res.news);setLoading(false)}
  return(
    <div>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:13}}>
        <div style={{fontFamily:"Space Grotesk,sans-serif",fontSize:16,fontWeight:700,color:"#f1f5f9"}}>Market News</div>
        <button onClick={refresh} disabled={loading} style={{background:"rgba(59,130,246,.1)",color:"#60a5fa",border:"1px solid rgba(59,130,246,.2)",padding:"5px 12px",borderRadius:7,fontSize:11,fontWeight:600,cursor:"pointer",fontFamily:"Inter,sans-serif",opacity:loading?.5:1}}>{loading?"...":"↻ Refresh"}</button>
      </div>
      <div style={{display:"flex",gap:5,flexWrap:"wrap",marginBottom:12}}>
        {["all","forex","crypto","gold","stocks"].map(f=>(
          <button key={f} onClick={()=>setFilter(f)} style={{background:filter===f?"#3b82f6":"rgba(0,0,0,.3)",border:`1px solid ${filter===f?"#3b82f6":"rgba(255,255,255,.06)"}`,color:filter===f?"#fff":"#334155",padding:"4px 11px",borderRadius:20,fontSize:10,fontWeight:600,cursor:"pointer",fontFamily:"Inter,sans-serif",textTransform:"uppercase",letterSpacing:".3px"}}>{f==="all"?"All":f.toUpperCase()}</button>
        ))}
      </div>
      {loading&&<div style={{background:"rgba(13,17,30,.7)",border:"1px solid rgba(255,255,255,.05)",borderRadius:13,padding:14}}><div style={{display:"flex",flexDirection:"column",gap:9}}>{[1,2,3,4].map(i=><div key={i} style={{background:"rgba(255,255,255,.03)",borderRadius:8,height:46,animation:"pulse 1.5s ease-in-out infinite"}}/>)}</div><style>{`@keyframes pulse{0%,100%{opacity:.4}50%{opacity:.8}}`}</style></div>}
      {!loading&&filtered.length>0&&(
        <div style={{background:"rgba(13,17,30,.7)",border:"1px solid rgba(255,255,255,.05)",borderRadius:13,padding:14}}>
          {filtered.map((n,i)=>(
            <div key={n.id||i} style={{display:"flex",gap:9,padding:"11px 0",borderBottom:i<filtered.length-1?"1px solid rgba(255,255,255,.03)":"none",alignItems:"flex-start"}}>
              <span style={{fontSize:9,padding:"2px 6px",borderRadius:3,fontWeight:700,flexShrink:0,border:"1px solid",marginTop:2,letterSpacing:".3px",...{forex:{background:"rgba(59,130,246,.1)",color:"#60a5fa",borderColor:"rgba(59,130,246,.2)"},crypto:{background:"rgba(234,179,8,.07)",color:"#fbbf24",borderColor:"rgba(234,179,8,.2)"},gold:{background:"rgba(251,146,60,.07)",color:"#fb923c",borderColor:"rgba(251,146,60,.2)"},stocks:{background:"rgba(192,132,252,.07)",color:"#c084fc",borderColor:"rgba(192,132,252,.2)"}}[n.tag]}}>{n.label}</span>
              <div><div style={{fontSize:12,color:"#94a3b8",lineHeight:1.5}}>{n.text}</div><div style={{fontSize:9,color:"#1e293b",marginTop:2}}>{n.time||timeAgo(n.created_at)}</div></div>
            </div>
          ))}
        </div>
      )}
      {!loading&&filtered.length===0&&(
        <div style={{background:"rgba(13,17,30,.7)",border:"1px solid rgba(255,255,255,.05)",borderRadius:13,padding:14,textAlign:"center",paddingTop:24,paddingBottom:24}}>
          <div style={{fontSize:28,marginBottom:8}}>📰</div>
          <div style={{fontSize:11,color:"#334155",marginBottom:12}}>Click Refresh to load latest trading news.</div>
          <button onClick={refresh} style={{background:"linear-gradient(135deg,#2563eb,#7c3aed)",color:"#fff",border:"none",padding:"10px 20px",borderRadius:9,fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"Inter,sans-serif"}}>Load News</button>
        </div>
      )}
    </div>
  )
}

function CommunityTab({user,owner,posts,setPosts}) {
  const [text,setText]=useState("")
  const [posting,setPosting]=useState(false)
  const SOCIAL_WA = "https://whatsapp.com/channel/0029Vb82WLhCXC3GAv8H5Z0n"

  const addPost=async()=>{
    if(!text.trim())return;setPosting(true)
    const res=await api("posts","POST",{email:user.email,text:text.trim(),username:user.username,user_name:user.name,pinned:owner})
    if(res.success)setPosts(p=>owner?[res.post,...p]:[...p.filter(x=>x.pinned),res.post,...p.filter(x=>!x.pinned)])
    setText("");setPosting(false)
  }

  const vote=async(postId,voteType)=>{
    await api("posts/vote","POST",{postId,voterEmail:user.email,voteType})
    const fresh=await api("posts")
    if(fresh.success)setPosts(fresh.posts)
  }

  const pinPost=async(postId,pinned)=>{
    await api("posts/pin","POST",{postId,pinned,ownerEmail:user.email})
    const fresh=await api("posts")
    if(fresh.success)setPosts(fresh.posts)
  }

  const deletePost=async(postId)=>{
    await api("posts/delete","POST",{postId,ownerEmail:user.email})
    setPosts(p=>p.filter(x=>x.id!==postId))
  }

  return(
    <div>
      <div style={{fontFamily:"Space Grotesk,sans-serif",fontSize:16,fontWeight:700,color:"#f1f5f9",marginBottom:2}}>Community</div>
      <div style={{fontSize:11,color:"#334155",marginBottom:13}}>Share market views & discuss with other traders</div>

      {/* WhatsApp CTA */}
      <a href={SOCIAL_WA} target="_blank" rel="noopener noreferrer" style={{display:"flex",alignItems:"center",gap:12,background:"rgba(37,211,102,.06)",border:"1px solid rgba(37,211,102,.2)",borderRadius:13,padding:"13px 15px",marginBottom:13,textDecoration:"none",cursor:"pointer"}}>
        <div style={{width:40,height:40,borderRadius:10,background:"rgba(37,211,102,.15)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,flexShrink:0}}>✆</div>
        <div style={{flex:1}}>
          <div style={{fontSize:13,fontWeight:700,color:"#25d366",marginBottom:2}}>Join SignalOrbit WhatsApp</div>
          <div style={{fontSize:11,color:"#475569"}}>Get instant signal alerts & live market updates</div>
        </div>
        <span style={{color:"#25d366",fontSize:16}}>→</span>
      </a>

      {/* Post box */}
      <div style={{background:"rgba(13,17,30,.7)",border:"1px solid rgba(255,255,255,.05)",borderRadius:13,padding:14,marginBottom:10}}>
        <textarea value={text} onChange={e=>setText(e.target.value)} rows={3} placeholder="Share your market view, analysis or trade setup..." style={{width:"100%",background:"rgba(0,0,0,.3)",border:"1px solid rgba(255,255,255,.06)",color:"#e2e8f0",padding:"10px 12px",borderRadius:9,fontSize:12,fontFamily:"Inter,sans-serif",resize:"none",outline:"none",lineHeight:1.6}}/>
        {owner&&<div style={{fontSize:10,color:"#4ade80",marginTop:5,marginBottom:4,display:"flex",alignItems:"center",gap:5}}><VerifiedBadge size={10}/>Your post will be pinned automatically</div>}
        <button onClick={addPost} disabled={!text.trim()||posting} style={{width:"100%",background:"linear-gradient(135deg,#2563eb,#7c3aed)",color:"#fff",border:"none",padding:11,borderRadius:10,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"Inter,sans-serif",marginTop:8,opacity:!text.trim()||posting?.4:1}}>{posting?"Posting...":"Post View →"}</button>
      </div>

      {posts.map(p=>(
        <div key={p.id} style={{background:p.pinned?"rgba(234,179,8,.02)":"rgba(0,0,0,.2)",border:`1px solid ${p.pinned?"rgba(234,179,8,.2)":"rgba(255,255,255,.05)"}`,borderRadius:12,padding:13,marginBottom:8}}>
          {p.pinned&&<div style={{fontSize:9,color:"#fb923c",fontWeight:700,marginBottom:7,letterSpacing:".3px"}}>📌 PINNED</div>}
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:9}}>
            <div style={{width:30,height:30,borderRadius:"50%",background:"rgba(59,130,246,.15)",color:"#60a5fa",display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700,flexShrink:0,overflow:"hidden"}}>
              {p.users?.pic?<img src={p.users.pic} alt="" style={{width:"100%",height:"100%",objectFit:"cover"}}/>:initials(p.user_name||"U")}
            </div>
            <div style={{flex:1}}>
              <div style={{fontSize:12,fontWeight:600,color:"#e2e8f0",display:"flex",alignItems:"center",gap:5,flexWrap:"wrap"}}>
                @{p.username}
                {p.users?.is_owner&&<span style={{display:"inline-flex",alignItems:"center",gap:3,fontSize:9,background:"rgba(34,197,94,.1)",color:"#4ade80",border:"1px solid rgba(34,197,94,.2)",borderRadius:10,padding:"1px 6px",fontWeight:700}}><VerifiedBadge size={9}/>OWNER</span>}
              </div>
              <div style={{fontSize:9,color:"#1e293b"}}>{timeAgo(p.created_at)}</div>
            </div>
            {owner&&(
              <div style={{display:"flex",gap:4,flexShrink:0}}>
                <button onClick={()=>pinPost(p.id,!p.pinned)} style={{background:p.pinned?"rgba(234,179,8,.1)":"rgba(0,0,0,.2)",border:`1px solid ${p.pinned?"rgba(234,179,8,.2)":"rgba(255,255,255,.06)"}`,color:p.pinned?"#fbbf24":"#334155",padding:"3px 7px",borderRadius:5,fontSize:9,cursor:"pointer",fontFamily:"Inter,sans-serif"}}>{p.pinned?"Unpin":"📌"}</button>
                <button onClick={()=>deletePost(p.id)} style={{background:"rgba(239,68,68,.08)",color:"#f87171",border:"1px solid rgba(239,68,68,.15)",padding:"3px 7px",borderRadius:5,fontSize:9,cursor:"pointer",fontFamily:"Inter,sans-serif"}}>✕</button>
              </div>
            )}
          </div>
          <div style={{fontSize:12,color:"#64748b",lineHeight:1.7,marginBottom:10}}>{p.text}</div>
          <div style={{display:"flex",gap:12}}>
            <button onClick={()=>vote(p.id,"agree")} style={{background:"none",border:"none",color:"#1e293b",fontSize:11,cursor:"pointer",display:"flex",alignItems:"center",gap:4,fontFamily:"Inter,sans-serif",fontWeight:500,padding:0}}>👍 {p.agree_count||0} Agree</button>
            <button onClick={()=>vote(p.id,"disagree")} style={{background:"none",border:"none",color:"#1e293b",fontSize:11,cursor:"pointer",display:"flex",alignItems:"center",gap:4,fontFamily:"Inter,sans-serif",fontWeight:500,padding:0}}>👎 {p.disagree_count||0} Disagree</button>
          </div>
        </div>
      ))}
    </div>
  )
}

function ProfileTab({user,setUser,owner,posts,onLogout,social}) {
  const [editMode,setEditMode]=useState(false)
  const [name,setName]=useState(user.name)
  const [newPic,setNewPic]=useState(null)
  const [saving,setSaving]=useState(false)
  const myPosts=posts.filter(p=>p.username===user.username)

  const saveProfile=async()=>{
    setSaving(true)
    const updates={name}
    if(newPic)updates.pic=newPic
    const res=await api("auth/update-profile","POST",{email:user.email,...updates})
    if(res.success){
      const updated={...user,...res.user}
      setUser(updated)
      localStorage.setItem("so_user",JSON.stringify(updated))
      setEditMode(false)
    }
    setSaving(false)
  }

  return(
    <div>
      {/* Profile header */}
      <div style={{background:"linear-gradient(135deg,rgba(59,130,246,.07),rgba(139,92,246,.05))",border:"1px solid rgba(255,255,255,.05)",borderRadius:13,padding:18,marginBottom:10,textAlign:"center"}}>
        <div style={{width:68,height:68,borderRadius:"50%",background:owner?"rgba(34,197,94,.15)":"rgba(59,130,246,.15)",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 11px",overflow:"hidden",border:`2px solid ${owner?"rgba(34,197,94,.25)":"rgba(59,130,246,.25)"}`}}>
          {(newPic||user.pic)?<img src={newPic||user.pic} alt="" style={{width:"100%",height:"100%",objectFit:"cover"}}/>:<span style={{color:owner?"#4ade80":"#60a5fa",fontFamily:"Space Grotesk,sans-serif",fontSize:22,fontWeight:700}}>{initials(user.name)}</span>}
        </div>
        <div style={{fontFamily:"Space Grotesk,sans-serif",fontSize:17,fontWeight:700,color:"#f1f5f9",marginBottom:3,display:"flex",alignItems:"center",justifyContent:"center",gap:5}}>
          {user.name} {owner&&<VerifiedBadge size={16}/>}
        </div>
        <div style={{fontSize:11,color:"#334155",marginBottom:12}}>@{user.username}</div>
        <div style={{display:"flex",justifyContent:"center",gap:22}}>
          {[["Posts",myPosts.length],["Joined",new Date(user.created_at||Date.now()).toLocaleDateString("en-US",{month:"short",year:"numeric"})]].map(([l,v])=>(
            <div key={l} style={{textAlign:"center"}}>
              <div style={{fontFamily:"Space Grotesk,sans-serif",fontSize:15,fontWeight:700,color:"#e2e8f0"}}>{v}</div>
              <div style={{fontSize:9,color:"#334155",textTransform:"uppercase",letterSpacing:".4px",marginTop:1}}>{l}</div>
            </div>
          ))}
        </div>
        <button onClick={()=>setEditMode(!editMode)} style={{background:"rgba(59,130,246,.1)",color:"#60a5fa",border:"1px solid rgba(59,130,246,.2)",padding:"5px 14px",borderRadius:7,fontSize:11,fontWeight:600,cursor:"pointer",fontFamily:"Inter,sans-serif",marginTop:12}}>{editMode?"Cancel":"Edit Profile"}</button>
      </div>

      {editMode&&(
        <div style={{background:"rgba(13,17,30,.7)",border:"1px solid rgba(255,255,255,.05)",borderRadius:13,padding:14,marginBottom:10}}>
          <div style={{fontSize:12,fontWeight:600,color:"#e2e8f0",marginBottom:11}}>Edit Profile</div>
          <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:12}}>
            <label style={{width:54,height:54,borderRadius:"50%",border:"2px dashed rgba(59,130,246,.3)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,cursor:"pointer",background:"rgba(0,0,0,.3)",flexShrink:0,overflow:"hidden",position:"relative"}}>
              {(newPic||user.pic)?<img src={newPic||user.pic} alt="" style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover",borderRadius:"50%"}}/>:"📷"}
              <input type="file" accept="image/*" style={{display:"none"}} onChange={e=>{if(e.target.files[0]){const r=new FileReader();r.onload=ev=>setNewPic(ev.target.result);r.readAsDataURL(e.target.files[0])}}}/>
            </label>
            <div><div style={{fontSize:12,fontWeight:600,color:"#e2e8f0",marginBottom:2}}>Change Photo</div><div style={{fontSize:10,color:"#334155"}}>Click to upload</div></div>
          </div>
          <div style={{marginBottom:12}}>
            <div style={{fontSize:10,fontWeight:600,color:"#334155",marginBottom:4,textTransform:"uppercase",letterSpacing:".5px"}}>Display Name</div>
            <input value={name} onChange={e=>setName(e.target.value)} style={{width:"100%",background:"rgba(0,0,0,.4)",border:"1px solid rgba(255,255,255,.06)",color:"#e2e8f0",padding:"10px 12px",borderRadius:9,fontSize:13,fontFamily:"Inter,sans-serif",outline:"none"}}/>
          </div>
          <button onClick={saveProfile} disabled={saving} style={{width:"100%",background:"linear-gradient(135deg,#2563eb,#7c3aed)",color:"#fff",border:"none",padding:11,borderRadius:10,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"Inter,sans-serif",opacity:saving?.5:1}}>{saving?"Saving...":"Save Changes →"}</button>
        </div>
      )}

      {/* Social links */}
      <div style={{background:"rgba(13,17,30,.7)",border:"1px solid rgba(255,255,255,.05)",borderRadius:13,padding:14,marginBottom:10}}>
        <div style={{fontSize:12,fontWeight:600,color:"#e2e8f0",marginBottom:12}}>Follow SignalOrbit</div>
        {[
          {href:social.youtube,icon:"▶",label:"YouTube",sub:"Subscribe for video analysis",col:"#ff6b6b",bg:"rgba(255,0,0,.08)"},
          {href:social.instagram,icon:"◈",label:"Instagram",sub:"Follow for daily setups",col:"#e1306c",bg:"rgba(225,48,108,.08)"},
          {href:social.facebook,icon:"f",label:"Facebook",sub:"Join our trading community",col:"#5a9ff5",bg:"rgba(24,119,242,.08)"},
          {href:social.whatsapp,icon:"✆",label:"WhatsApp",sub:"Instant signal alerts",col:"#25d366",bg:"rgba(37,211,102,.08)"},
        ].map(s=>(
          <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" style={{display:"flex",alignItems:"center",gap:10,padding:"10px 12px",borderRadius:9,marginBottom:7,background:s.bg,textDecoration:"none",border:"1px solid rgba(255,255,255,.05)"}}>
            <div style={{width:32,height:32,borderRadius:8,background:"rgba(255,255,255,.06)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,fontWeight:700,color:s.col,flexShrink:0}}>{s.icon}</div>
            <div style={{flex:1}}>
              <div style={{fontSize:12,fontWeight:600,color:s.col}}>{s.label}</div>
              <div style={{fontSize:10,color:"#475569",marginTop:1}}>{s.sub}</div>
            </div>
            <span style={{color:s.col,fontSize:13,opacity:.6}}>→</span>
          </a>
        ))}
      </div>

      {/* My posts */}
      <div style={{background:"rgba(13,17,30,.7)",border:"1px solid rgba(255,255,255,.05)",borderRadius:13,padding:14,marginBottom:10}}>
        <div style={{fontSize:12,fontWeight:600,color:"#e2e8f0",marginBottom:10}}>My Posts ({myPosts.length})</div>
        {myPosts.length===0&&<div style={{fontSize:11,color:"#334155",textAlign:"center",padding:"14px 0"}}>No posts yet</div>}
        {myPosts.map(p=>(
          <div key={p.id} style={{padding:"9px 0",borderBottom:"1px solid rgba(255,255,255,.03)"}}>
            <div style={{fontSize:11,color:"#64748b",lineHeight:1.5,marginBottom:5}}>{p.text}</div>
            <div style={{display:"flex",gap:10,fontSize:10,color:"#334155"}}>
              <span>👍 {p.agree_count||0}</span><span>👎 {p.disagree_count||0}</span><span>{timeAgo(p.created_at)}</span>
            </div>
          </div>
        ))}
      </div>

      <div style={{marginBottom:3,padding:"10px 12px",background:"rgba(234,179,8,.05)",border:"1px solid rgba(234,179,8,.1)",borderRadius:9,fontSize:10,color:"#64748b",textAlign:"center",lineHeight:1.7}}>
        ⚠️ SignalOrbit provides educational content only. Not financial advice.<br/>Trading involves significant risk of loss.
      </div>
      <button onClick={onLogout} style={{width:"100%",background:"rgba(239,68,68,.07)",border:"1px solid rgba(239,68,68,.15)",color:"#f87171",padding:11,borderRadius:9,fontSize:12,cursor:"pointer",fontFamily:"Inter,sans-serif",marginTop:8}}>Logout</button>
    </div>
  )
}
