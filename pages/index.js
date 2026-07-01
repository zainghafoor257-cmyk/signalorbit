import { useState, useEffect, useRef, useCallback } from 'react'
import Head from 'next/head'

const OWNER_EMAIL = 'zainghafoor257@gmail.com'
const PROP_FIRMS = ["FTMO","MyForexFunds","The5ers","FundedNext","Topstep","Apex Trader","True Forex Funds","E8 Markets","Funded Trading Plus","Other"]
const ACCOUNT_TYPES = ["1-Step Challenge","2-Step Challenge","3-Step Challenge","Instant Funding"]
const ACCOUNT_SIZES = ["$2,000","$5,000","$10,000","$25,000","$50,000","$100,000","$200,000"]
const UNAME_WORDS = ["trader","fx","pip","gold","signal","orbit","pro","elite","hawk","bull","bear","ace"]

const isOwner = (e) => e?.toLowerCase() === OWNER_EMAIL.toLowerCase()
const initials = (n) => (n||"U").split(" ").map(w=>w[0]).join("").toUpperCase().slice(0,2)
const timeAgo = (d) => { const s=Math.floor((Date.now()-new Date(d).getTime())/1000);if(s<60)return"Just now";if(s<3600)return Math.floor(s/60)+"m ago";if(s<86400)return Math.floor(s/3600)+"h ago";return Math.floor(s/86400)+"d ago" }
const randColor = () => { const c=[["rgba(59,130,246,.15)","#60a5fa"],["rgba(34,197,94,.1)","#4ade80"],["rgba(251,146,60,.1)","#fb923c"],["rgba(192,132,252,.1)","#c084fc"]];return c[Math.floor(Math.random()*c.length)] }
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
function genUsernameSuggestions(base, taken=[]) {
  const clean=(base||"user").toLowerCase().replace(/[^a-z0-9]/g,"").slice(0,10)||"user"
  const out=[]
  let tries=0
  while(out.length<4&&tries<20){
    tries++
    const s=Math.random()>0.5?`${clean}${UNAME_WORDS[Math.floor(Math.random()*UNAME_WORDS.length)]}`:`${clean}${Math.floor(Math.random()*900)+100}`
    if(!taken.includes(s)&&!out.includes(s))out.push(s)
  }
  return out
}

const VerifiedBadge = ({size=14}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{flexShrink:0,display:"inline-block",verticalAlign:"middle"}}>
    <path d="M12 2L14.4 4.8L18 4L18.8 7.6L22 9L20.4 12L22 15L18.8 16.4L18 20L14.4 19.2L12 22L9.6 19.2L6 20L5.2 16.4L2 15L3.6 12L2 9L5.2 7.6L6 4L9.6 4.8L12 2Z" fill="#22c55e"/>
    <path d="M8 12L10.5 14.5L16 9" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
)

async function api(path, method="GET", body=null) {
  const opts = { method, headers: {"Content-Type":"application/json"} }
  if(body) opts.body = JSON.stringify(body)
  const res = await fetch(`/api/${path}`, opts)
  return res.json()
}

export default function Home() {
  const [user, setUser] = useState(null)
  const [tab, setTab] = useState("prop")
  const [accounts, setAccounts] = useState([])
  const [trades, setTrades] = useState([])
  const [posts, setPosts] = useState([])
  const [news, setNews] = useState([])
  const [notifications, setNotifications] = useState([])
  const [myFollowing, setMyFollowing] = useState([])
  const [showNotifs, setShowNotifs] = useState(false)
  const [newsFilter, setNewsFilter] = useState("all")
  const [newsLoading, setNewsLoading] = useState(false)
  const [authScreen, setAuthScreen] = useState("welcome")

  const loadUserData = useCallback(async (u) => {
    if(!u) return
    const [accsRes, tradesRes, postsRes, notifsRes] = await Promise.all([
      api(`accounts?email=${encodeURIComponent(u.email)}`),
      api(`trades?email=${encodeURIComponent(u.email)}`),
      api("posts"),
      api(`notifications?email=${encodeURIComponent(u.email)}`)
    ])
    if(accsRes.success) setAccounts(accsRes.accounts)
    if(tradesRes.success) setTrades(tradesRes.trades)
    if(postsRes.success) setPosts(postsRes.posts)
    if(notifsRes.success) setNotifications(notifsRes.notifications)
    // Load following
    const followRes = await api(`follows?email=${encodeURIComponent(u.email)}&username=${encodeURIComponent(u.username)}`)
    if(followRes.success) setMyFollowing(followRes.myFollowing || [])
  }, [])

  const loadNews = useCallback(async () => {
    setNewsLoading(true)
    try {
      const res = await api("news")
      if(res.success) setNews(res.news)
    } catch(e) {}
    setNewsLoading(false)
  }, [])

  useEffect(() => {
    if(user) { loadUserData(user); loadNews(); }
  }, [user])

  const handleLogin = (u) => { setUser(u); setTab("prop") }
  const handleLogout = () => { setUser(null); setAuthScreen("welcome"); setAccounts([]); setTrades([]); setPosts([]); setNotifications([]) }

  const unread = notifications.filter(n=>!n.read).length
  const owner = isOwner(user?.email)

  const TABS = [
    {k:"prop",i:"🏦",l:"Prop"},
    {k:"free",i:"📊",l:"Signal"},
    {k:"plan",i:"🎯",l:"Plan"},
    {k:"news",i:"📰",l:"News"},
    {k:"community",i:"👥",l:"Community"},
    {k:"profile",i:"⚙️",l:"Profile"},
  ]

  if(!user) return (
    <AuthScreen
      screen={authScreen}
      setScreen={setAuthScreen}
      onLogin={handleLogin}
    />
  )

  return (
    <>
      <Head><title>SignalOrbit — AI Trading Signals</title></Head>
      <div className="app">
        <nav className="nav">
          <div className="logo-wrap">
            <div className="logo-ic">📡</div>
            <div className="logo-text">Signal<span>Orbit</span></div>
          </div>
          <div className="nav-r">
            <div className="notif-btn" onClick={()=>setShowNotifs(!showNotifs)}>
              🔔{unread>0&&<div className="ndot"/>}
            </div>
            <div className="upill" onClick={()=>setTab("profile")}>
              <div className="nav-av" style={{background:owner?"rgba(34,197,94,.15)":"rgba(59,130,246,.15)",color:owner?"#4ade80":"#60a5fa"}}>
                {user.pic?<img src={user.pic} alt="" style={{width:"100%",height:"100%",objectFit:"cover",borderRadius:"50%"}}/>:initials(user.name)}
              </div>
              <span className="uname">@{user.username}</span>
              {owner&&<VerifiedBadge size={12}/>}
            </div>
            <button className="nav-exit" onClick={handleLogout}>Exit</button>
          </div>
          {showNotifs&&(
            <div className="notif-panel">
              <div className="notif-hdr">
                Notifications
                <button onClick={async()=>{await api("notifications","POST",{email:user.email});setNotifications(p=>p.map(n=>({...n,read:true})));setShowNotifs(false)}}>Mark read</button>
              </div>
              {notifications.length===0?<div className="notif-empty">No notifications yet</div>:notifications.map(n=>(
                <div key={n.id} className={`notif-item ${!n.read?"unread":""}`}>
                  <span>{n.icon}</span>
                  <div>
                    <div className="notif-text" dangerouslySetInnerHTML={{__html:n.text}}/>
                    <div className="notif-time">{timeAgo(n.created_at)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </nav>

        <div className="tabs-bar">
          {TABS.map(t=>(
            <button key={t.k} className={`tab-btn ${tab===t.k?"on":""}`} onClick={()=>{setTab(t.k);setShowNotifs(false)}}>
              {t.i} {t.l}
            </button>
          ))}
        </div>

        <div className="content" onClick={()=>showNotifs&&setShowNotifs(false)}>
          {tab==="prop"&&<PropTab user={user} owner={owner} accounts={accounts} setAccounts={setAccounts} trades={trades} setTrades={setTrades} notifications={notifications} setNotifications={setNotifications}/>}
          {tab==="free"&&<FreeTab/>}
          {tab==="plan"&&<PlanTab trades={trades}/>}
          {tab==="news"&&<NewsTab news={news} newsFilter={newsFilter} setNewsFilter={setNewsFilter} newsLoading={newsLoading} loadNews={loadNews}/>}
          {tab==="community"&&<CommunityTab user={user} owner={owner} posts={posts} setPosts={setPosts} myFollowing={myFollowing} setMyFollowing={setMyFollowing}/>}
          {tab==="profile"&&<ProfileTab user={user} setUser={setUser} owner={owner} posts={posts} myFollowing={myFollowing} onLogout={handleLogout}/>}
        </div>
      </div>
    </>
  )
}

// ── AUTH ─────────────────────────────────────────────────────────────────────
function AuthScreen({screen, setScreen, onLogin}) {
  const [name,setName]=useState("")
  const [email,setEmail]=useState("")
  const [username,setUsername]=useState("")
  const [pic,setPic]=useState(null)
  const [otp,setOtp]=useState(["","","","","",""])
  const [pw,setPw]=useState("")
  const [cpw,setCpw]=useState("")
  const [lEmail,setLEmail]=useState("")
  const [lPw,setLPw]=useState("")
  const [err,setErr]=useState("")
  const [info,setInfo]=useState("")
  const [loading,setLoading]=useState(false)
  const [timer,setTimer]=useState(60)
  const [unameStatus,setUnameStatus]=useState(null)
  const [unameSuggestions,setUnameSuggestions]=useState([])
  const [agreed,setAgreed]=useState(false)
  const otpRefs=useRef([])
  const debRef=useRef(null)

  useEffect(()=>{
    let t; if(screen==="otp"&&timer>0) t=setTimeout(()=>setTimer(v=>v-1),1000)
    return()=>clearTimeout(t)
  },[screen,timer])

  const checkUsername = (val) => {
    const v=val.toLowerCase().replace(/[^a-z0-9_.]/g,"")
    setUsername(v)
    if(v.length<3){setUnameStatus(null);setUnameSuggestions([]);return}
    setUnameStatus("checking")
    clearTimeout(debRef.current)
    debRef.current=setTimeout(async()=>{
      const res=await api(`auth/check-username?username=${v}`)
      if(res.available){setUnameStatus("ok");setUnameSuggestions([])}
      else{setUnameStatus("taken");setUnameSuggestions(genUsernameSuggestions(name||v,[v]))}
    },500)
  }

  const sendOtp = async() => {
    if(!name.trim())return setErr("Enter your full name")
    if(!email.includes("@"))return setErr("Enter a valid email")
    if(!username||username.length<3)return setErr("Username must be at least 3 characters")
    if(unameStatus==="taken")return setErr("Username taken")
    if(!agreed)return setErr("Please agree to Terms & Conditions")
    setErr("");setLoading(true)
    const res=await api("auth/send-otp","POST",{email,name,username})
    setLoading(false)
    if(!res.success)return setErr(res.error||"Failed to send OTP")
    setInfo(res.message||`OTP sent to ${email}`)
    setTimer(60);setOtp(["","","","","",""]);setScreen("otp")
  }

  const verifyOtp = async() => {
    const code=otp.join("")
    if(code.length<6)return setErr("Enter all 6 digits")
    setLoading(true)
    const res=await api("auth/verify-otp","POST",{email,otp:code})
    setLoading(false)
    if(!res.success)return setErr(res.error||"Wrong OTP")
    setErr("");setInfo("");setScreen("password")
  }

  const createAccount = async() => {
    if(pw.length<6)return setErr("Password must be at least 6 characters")
    if(pw!==cpw)return setErr("Passwords do not match")
    setLoading(true)
    const res=await api("auth/signup","POST",{name,email,username,password:pw,pic})
    setLoading(false)
    if(!res.success)return setErr(res.error||"Signup failed")
    onLogin(res.user)
  }

  const doLogin = async() => {
    if(!lEmail||!lPw)return setErr("Enter email and password")
    setLoading(true)
    const res=await api("auth/login","POST",{email:lEmail,password:lPw})
    setLoading(false)
    if(!res.success)return setErr(res.error||"Login failed")
    onLogin(res.user)
  }

  const handleOtp=(i,v)=>{
    if(!/^\d*$/.test(v))return
    const n=[...otp];n[i]=v.slice(-1);setOtp(n)
    if(v&&i<5){setTimeout(()=>otpRefs.current[i+1]?.focus(),10)}
  }
  const handleOtpKey=(i,e)=>{if(e.key==="Backspace"&&!otp[i]&&i>0){const n=[...otp];n[i-1]="";setOtp(n);setTimeout(()=>otpRefs.current[i-1]?.focus(),10)}}

  const step={signup:1,otp:2,password:3}[screen]||0

  return(
    <div className="auth-page">
      <Head><title>SignalOrbit — Login</title></Head>
      <div className="auth-brand">
        <div className="auth-logo-ic">📡</div>
        <div className="auth-name">Signal<span>Orbit</span></div>
        <div className="auth-tagline">Professional Trading Signals · Prop Firm Tools · Community</div>
      </div>
      <div className="auth-card">
        {screen==="welcome"&&(
          <>
            <div className="ac-title">Welcome to SignalOrbit</div>
            <div className="ac-sub">Professional trading signals and prop firm tools for serious traders.</div>
            <button className="btn-p" onClick={()=>setScreen("signup")}>Create Free Account</button>
            <button className="btn-g" onClick={()=>setScreen("login")}>Login to Account</button>
          </>
        )}
        {screen==="signup"&&(
          <>
            <div className="steps-row">{[1,2,3].map(i=><div key={i} className={`step-d ${i<step?"done":i===step?"active":""}`}/>)}</div>
            <div className="ac-title">Create Account</div>
            <div className="ac-sub">Real-time email verification required.</div>
            {err&&<div className="al err">{err}</div>}
            <div className="pic-row">
              <label className="pic-circle">
                {pic?<img src={pic} alt="" style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover",borderRadius:"50%"}}/>:"📷"}
                <input type="file" accept="image/*" style={{display:"none"}} onChange={e=>{if(e.target.files[0]){const r=new FileReader();r.onload=ev=>setPic(ev.target.result);r.readAsDataURL(e.target.files[0])}}}/>
              </label>
              <div><div style={{fontSize:12,fontWeight:600,color:"#e2e8f0",marginBottom:2}}>Profile Photo</div><div style={{fontSize:10,color:"#334155"}}>Optional</div></div>
            </div>
            <div className="fl2"><label>Full Name</label><input placeholder="e.g. Zain Ghafoor" value={name} onChange={e=>setName(e.target.value)}/></div>
            <div className="fl2"><label>Email Address</label><input type="email" placeholder="you@gmail.com" value={email} onChange={e=>setEmail(e.target.value)}/></div>
            <div className="fl2">
              <label>Username</label>
              <input placeholder="e.g. zaintrader" value={username} onChange={e=>checkUsername(e.target.value)} style={{borderColor:unameStatus==="taken"?"rgba(239,68,68,.4)":unameStatus==="ok"?"rgba(34,197,94,.4)":""}}/>
              {unameStatus==="checking"&&<div className="hint info">Checking...</div>}
              {unameStatus==="taken"&&<div className="hint err">❌ @{username} is taken</div>}
              {unameStatus==="ok"&&<div className="hint ok">✓ @{username} is available!</div>}
              {unameSuggestions.length>0&&<div className="sugs">{unameSuggestions.map(s=><button key={s} className="sug" onClick={()=>{setUsername(s);setUnameStatus("ok");setUnameSuggestions([])}}>@{s}</button>)}</div>}
            </div>
            <div style={{display:"flex",alignItems:"flex-start",gap:9,margin:"10px 0",fontSize:11,color:"#64748b",lineHeight:1.5}}>
              <input type="checkbox" id="agree-cb" checked={agreed} onChange={e=>setAgreed(e.target.checked)} style={{marginTop:2,flexShrink:0}}/>
              <label htmlFor="agree-cb">I agree to the <a href="/terms" target="_blank" style={{color:"#3b82f6"}}>Terms & Conditions</a> and <a href="/privacy" target="_blank" style={{color:"#3b82f6"}}>Privacy Policy</a>. I understand this platform is for educational purposes only and does not provide financial advice.</label>
            </div>
            <button className="btn-p" onClick={sendOtp} disabled={loading||unameStatus==="taken"||!agreed}>{loading?"Sending OTP...":"Send Verification Code →"}</button>
            <div className="sw">Already have an account? <button onClick={()=>setScreen("login")}>Login</button></div>
          </>
        )}
        {screen==="otp"&&(
          <>
            <div className="steps-row">{[1,2,3].map(i=><div key={i} className={`step-d ${i<step?"done":i===step?"active":""}`}/>)}</div>
            <div className="ac-title">Check Your Email</div>
            <div className="ac-sub">6-digit code sent to <strong style={{color:"#3b82f6"}}>{email}</strong></div>
            {info&&<div className="al info">{info}</div>}
            {err&&<div className="al err">{err}</div>}
            <div className="otp-boxes">
              {otp.map((v,i)=>(
                <input key={i} className="otp-b" maxLength={1} value={v}
                  ref={el=>otpRefs.current[i]=el}
                  onChange={e=>handleOtp(i,e.target.value)}
                  onKeyDown={e=>handleOtpKey(i,e)}/>
              ))}
            </div>
            <div style={{textAlign:"center",fontSize:11,color:"#334155",marginBottom:10}}>
              {timer>0?`Resend in ${timer}s`:<button className="otp-resend" onClick={sendOtp}>Resend Code</button>}
            </div>
            <button className="btn-p" onClick={verifyOtp} disabled={loading}>{loading?"Verifying...":"Verify & Continue →"}</button>
            <button className="btn-g" onClick={()=>setScreen("signup")}>← Back</button>
          </>
        )}
        {screen==="password"&&(
          <>
            <div className="steps-row">{[1,2,3].map(i=><div key={i} className={`step-d ${i<=step?(i<step?"done":"active"):""}`}/>)}</div>
            <div className="ac-title">Create Password</div>
            <div className="ac-sub">Set a strong password to secure your account.</div>
            <div className="al ok">✓ Email verified successfully!</div>
            {err&&<div className="al err">{err}</div>}
            <div className="fl2"><label>Password</label><input type="password" placeholder="Minimum 6 characters" value={pw} onChange={e=>setPw(e.target.value)}/></div>
            <div className="fl2"><label>Confirm Password</label><input type="password" placeholder="Repeat password" value={cpw} onChange={e=>setCpw(e.target.value)}/></div>
            <button className="btn-p" onClick={createAccount} disabled={loading}>{loading?"Creating Account...":"Create Account →"}</button>
          </>
        )}
        {screen==="login"&&(
          <>
            <div className="ac-title">Welcome Back</div>
            <div className="ac-sub">Login to your SignalOrbit account.</div>
            {err&&<div className="al err">{err}</div>}
            <div className="fl2"><label>Email</label><input type="email" placeholder="you@gmail.com" value={lEmail} onChange={e=>setLEmail(e.target.value)}/></div>
            <div className="fl2"><label>Password</label><input type="password" placeholder="Your password" value={lPw} onChange={e=>setLPw(e.target.value)}/></div>
            <button className="btn-p" onClick={doLogin} disabled={loading}>{loading?"Logging in...":"Login →"}</button>
            <div className="sw">No account? <button onClick={()=>setScreen("signup")}>Create free</button></div>
          </>
        )}
      </div>
      <div style={{textAlign:"center",marginTop:14,fontSize:10,color:"#1e293b"}}>
        ⚠️ Not financial advice. For educational purposes only. Trading involves risk.
      </div>
    </div>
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
  const [drag,setDrag]=useState(false)
  const c=calcScore(trades)
  const sc=c.score>=80?"#4ade80":c.score>=60?"#fbbf24":"#f87171"
  const sb=c.score>=80?"rgba(34,197,94,.12)":c.score>=60?"rgba(234,179,8,.12)":"rgba(239,68,68,.12)"

  const loadImg=(file)=>{if(!file)return;const r=new FileReader();r.onload=e=>{setImg(e.target.result);setImgB64(e.target.result.split(",")[1])};r.readAsDataURL(file)}

  useEffect(()=>{
    const fn=e=>{const i=e.clipboardData?.items;if(!i)return;for(const x of i){if(x.type.startsWith("image/")){loadImg(x.getAsFile());return}}}
    window.addEventListener("paste",fn);return()=>window.removeEventListener("paste",fn)
  },[])

  const handlePaste=async()=>{
    try{const items=await navigator.clipboard.read();for(const item of items){const t=item.types.find(t=>t.startsWith("image/"));if(t){const b=await item.getType(t);loadImg(new File([b],"p.png",{type:t}));return}}alert("No image in clipboard.")}
    catch{alert("Use file upload or drag & drop.")}
  }

  const saveAccount=async()=>{
    const res=await api("accounts","POST",{email:user.email,account:form})
    if(res.success)setAccounts(p=>[...p,res.account])
    setView("list")
  }

  const deleteAccount=async(id)=>{
    await api("accounts","DELETE",{id,email:user.email})
    setAccounts(p=>p.filter(a=>a.id!==id))
    if(sel?.id===id)setSel(null)
  }

  const genSignal=async()=>{
    if(!imgB64||!sel)return
    setLoading(true)
    const res=await api("signal/prop","POST",{imageBase64:imgB64,account:sel})
    if(res.success){setSig(res.signal);setView("signal")}
    else alert("Signal generation failed: "+res.error)
    setLoading(false)
  }

  const logTrade=async()=>{
    if(!sig||!result)return
    const ns=parseInt(sel.size.replace(/\D/g,""))
    const pnl=result==="profit"?ns*0.005*parseFloat(sig.rr):-ns*0.005
    const trade={pair:sig.pair,direction:sig.direction,pnl:Math.round(pnl*100)/100,rr:parseFloat(sig.rr),status:result}
    const res=await api("trades","POST",{email:user.email,trade})
    if(res.success)setTrades(p=>[res.trade,...p])
    setResult(null);setView("list");setSig(null);setImg(null);setImgB64(null)
  }

  if(view==="add")return(
    <div>
      <div className="rhead"><button className="back-btn" onClick={()=>setView("list")}>←</button><div className="pt">Add Account</div></div>
      <div className="card" style={{marginTop:12}}>
        <div className="g2">
          <div className="ff full"><label>Prop Firm</label><select value={form.firm} onChange={e=>setForm({...form,firm:e.target.value})}>{PROP_FIRMS.map(f=><option key={f}>{f}</option>)}</select></div>
          <div className="ff"><label>Account Type</label><select value={form.atype} onChange={e=>setForm({...form,atype:e.target.value})}>{ACCOUNT_TYPES.map(t=><option key={t}>{t}</option>)}</select></div>
          <div className="ff"><label>Account Size</label><select value={form.size} onChange={e=>setForm({...form,size:e.target.value})}>{ACCOUNT_SIZES.map(s=><option key={s}>{s}</option>)}</select></div>
          <div className="ff"><label>Daily DD %</label><input type="number" placeholder="5" value={form.ddd} onChange={e=>setForm({...form,ddd:e.target.value})}/></div>
          <div className="ff"><label>Max DD %</label><input type="number" placeholder="10" value={form.mdd} onChange={e=>setForm({...form,mdd:e.target.value})}/></div>
          <div className="ff full"><label>Profit Target %</label><input type="number" placeholder="10" value={form.tgt} onChange={e=>setForm({...form,tgt:e.target.value})}/></div>
        </div>
        <button className="btn-p" style={{marginTop:12}} onClick={saveAccount}>Save Account →</button>
      </div>
    </div>
  )

  if(view==="signal"&&sig)return(
    <div>
      <div className="rhead"><button className="back-btn" onClick={()=>setView("list")}>←</button><div><div className="pt">Analysis Result</div><div className="ps">{sel?.firm} · {sel?.size}</div></div></div>
      <div className="card" style={{marginTop:11}}>
        <div className="sigc">
          <div className="sig-top">
            <div><span className="sig-pair">{sig.pair}</span> <span className="sig-tf">{sig.timeframe}</span></div>
            <div style={{display:"flex",gap:5,alignItems:"center"}}>
              {sig.confidence&&<span className={`conf-badge ${sig.confidence.toLowerCase()}`}>{sig.confidence}</span>}
              <span className={`bdg ${sig.direction==="BUY"?"buy":"sell"}`}>{sig.direction}</span>
            </div>
          </div>
          {sig.pattern&&<div className="sig-pat">📐 {sig.pattern}</div>}
          <div className="sig-grid">
            <div className="sg"><div className="sgl">Entry</div><div className="sgv c0">{sig.entry}</div></div>
            <div className="sg"><div className="sgl">Stop Loss</div><div className="sgv c1">{sig.sl}</div></div>
            <div className="sg"><div className="sgl">Take Profit</div><div className="sgv c2">{sig.tp}</div></div>
            <div className="sg"><div className="sgl">Lot Size</div><div className="sgv c5">{sig.lotSize}</div></div>
            <div className="sg"><div className="sgl">Risk</div><div className="sgv c3">{sig.riskPercent}% · ${sig.riskAmount}</div></div>
            <div className="sg"><div className="sgl">R:R</div><div className="sgv c4">1:{sig.rr}</div></div>
          </div>
          {sig.keyLevels&&<div className="sig-kls">{sig.keyLevels.map((l,i)=><span key={i} className="klt">{l}</span>)}</div>}
          <div className="sig-ana">{sig.analysis}</div>
        </div>
        <div className="disc">⚠️ This analysis is for educational purposes only. Not financial advice. Always apply proper risk management before executing any trade.</div>
        <div style={{marginTop:10}}>
          <div style={{fontSize:10,color:"#334155",marginBottom:7}}>Log trade result:</div>
          <div className="res-btns">
            <button className="r-btn" style={{borderColor:result==="profit"?"#22c55e":"rgba(255,255,255,.06)",background:result==="profit"?"rgba(34,197,94,.1)":"rgba(0,0,0,.2)",color:result==="profit"?"#4ade80":"#334155"}} onClick={()=>setResult("profit")}>✅ Profit (TP Hit)</button>
            <button className="r-btn" style={{borderColor:result==="loss"?"#ef4444":"rgba(255,255,255,.06)",background:result==="loss"?"rgba(239,68,68,.1)":"rgba(0,0,0,.2)",color:result==="loss"?"#f87171":"#334155"}} onClick={()=>setResult("loss")}>❌ Loss (SL Hit)</button>
          </div>
          {result&&<button className="btn-p" style={{marginTop:8}} onClick={logTrade}>Save to History →</button>}
        </div>
      </div>
    </div>
  )

  return(
    <div>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:2}}>
        <div className="pt">Prop Firm</div>
        <button className="bsm" onClick={()=>setView("add")}>+ Add Account</button>
      </div>
      <div className="ps">Select funded account → Upload chart → Get signal</div>
      {trades.length>=2&&(
        <div className="score-wrap">
          <div className="score-top">
            <div><div style={{fontSize:12,fontWeight:600,color:"#e2e8f0"}}>Consistency Score</div><div style={{fontSize:10,color:"#334155",marginTop:2}}>{trades.length} trades logged</div></div>
            <div className="score-circ" style={{background:sb,border:`2px solid ${sc}`}}>
              <div style={{fontSize:20,fontWeight:700,color:sc,fontFamily:"Space Grotesk,sans-serif",lineHeight:1}}>{c.score}</div>
              <div style={{fontSize:8,color:sc,textTransform:"uppercase",letterSpacing:".5px",marginTop:2}}>{c.grade}</div>
            </div>
          </div>
          <div className="sm-grid">
            <div className="sm-box"><div className="sm-v" style={{color:"#4ade80"}}>{c.wr}%</div><div className="sm-l">Win Rate</div></div>
            <div className="sm-box"><div className="sm-v" style={{color:"#a78bfa"}}>1:{c.avgRR}</div><div className="sm-l">Avg R:R</div></div>
            <div className="sm-box"><div className="sm-v" style={{color:"#fbbf24"}}>{c.streak}W</div><div className="sm-l">Best Streak</div></div>
          </div>
          <div style={{marginTop:10,display:"flex",flexDirection:"column",gap:6}}>
            {[["Win Rate",c.wr+"%","#4ade80",c.wr],["Avg R:R",c.avgRR,"#a78bfa",parseFloat(c.avgRR)*33],["Streak",c.streak+"W","#fbbf24",c.streak*20]].map(([l,v,col,w])=>(
              <div key={l} style={{display:"flex",alignItems:"center",gap:8}}>
                <div style={{fontSize:10,color:"#475569",width:65,flexShrink:0}}>{l}</div>
                <div style={{flex:1,height:3,background:"rgba(255,255,255,.05)",borderRadius:3,overflow:"hidden"}}><div style={{height:"100%",width:`${Math.min(100,w)}%`,background:col,borderRadius:3}}/></div>
                <div style={{fontSize:10,color:"#64748b",width:28,textAlign:"right"}}>{v}</div>
              </div>
            ))}
          </div>
        </div>
      )}
      {accounts.length===0&&(
        <div className="card"><div style={{textAlign:"center",padding:"24px 14px"}}>
          <div style={{fontSize:30,marginBottom:9}}>🏦</div>
          <div style={{fontSize:11,color:"#334155",marginBottom:13,lineHeight:1.6}}>Add your funded account to get personalized signals.</div>
          <button className="btn-p" onClick={()=>setView("add")}>Add First Account</button>
        </div></div>
      )}
      {accounts.map(a=>(
        <div key={a.id} className={`acc-item ${sel?.id===a.id?"on":""}`} onClick={()=>setSel(a)}>
          <div className="acc-ic">🏦</div>
          <div style={{flex:1}}>
            <div style={{fontSize:12,fontWeight:600,color:"#e2e8f0"}}>{a.firm}</div>
            <div style={{fontSize:10,color:"#334155",marginTop:1}}>{a.size} · {a.atype}</div>
            <div style={{fontSize:10,color:"#334155"}}>DD {a.ddd}% · Max {a.mdd}% · Target {a.tgt}%</div>
          </div>
          <div style={{display:"flex",gap:5,alignItems:"center"}}>
            <span className="bdg blue">Active</span>
            <button className="bdanger" onClick={e=>{e.stopPropagation();deleteAccount(a.id)}}>✕</button>
          </div>
        </div>
      ))}
      {sel&&(
        <div className="card" style={{marginTop:3}}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:11}}>
            <div style={{fontSize:12,fontWeight:600,color:"#e2e8f0"}}>Upload Chart — {sel.firm}</div>
            <span style={{fontSize:9,padding:"2px 8px",borderRadius:20,fontWeight:700,border:"1px solid",background:"rgba(234,179,8,.1)",color:"#fbbf24",borderColor:"rgba(234,179,8,.2)"}}>{sel.size}</span>
          </div>
          <div className={`uz ${drag?"drag":""}`} onDragOver={e=>{e.preventDefault();setDrag(true)}} onDragLeave={()=>setDrag(false)} onDrop={e=>{e.preventDefault();setDrag(false);loadImg(e.dataTransfer.files[0])}}>
            <div style={{fontSize:24,marginBottom:7}}>📈</div>
            <div className="uz-t">{img?"✓ Chart loaded — ready to analyze":"Drop chart here or click to upload"}</div>
            <div className="uz-s">PNG · JPG · WebP · Any broker · Any timeframe</div>
            <input type="file" accept="image/*" onChange={e=>loadImg(e.target.files[0])} style={{position:"absolute",inset:0,opacity:0,cursor:"pointer",width:"100%",height:"100%"}}/>
          </div>
          <button className="pbtn" onClick={handlePaste}>📋 Paste from Clipboard (or Ctrl+V)</button>
          {img&&<img src={img} style={{width:"100%",borderRadius:8,border:"1px solid rgba(255,255,255,.05)",marginTop:9,maxHeight:160,objectFit:"cover"}} alt="chart"/>}
          {loading&&<div className="lrow"><div className="spin"/>Analyzing chart...</div>}
          <button className="btn-p" style={{marginTop:10}} onClick={genSignal} disabled={!img||loading}>{loading?"Analyzing...":"Generate Analysis →"}</button>
        </div>
      )}
      {trades.length>0&&(
        <div className="card" style={{marginTop:3}}>
          <div style={{fontSize:12,fontWeight:600,color:"#e2e8f0",marginBottom:10}}>Trade History</div>
          {trades.slice(0,10).map(t=>(
            <div key={t.id} style={{display:"flex",alignItems:"center",gap:9,padding:"9px 0",borderBottom:"1px solid rgba(255,255,255,.03)"}}>
              <div style={{width:28,height:28,borderRadius:7,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,flexShrink:0,background:t.status==="profit"?"rgba(34,197,94,.1)":"rgba(239,68,68,.1)"}}>{t.status==="profit"?"✅":"❌"}</div>
              <div><div style={{fontSize:12,fontWeight:600,color:"#e2e8f0"}}>{t.pair} · {t.direction}</div><div style={{fontSize:9,color:"#1e293b",marginTop:1}}>{timeAgo(t.created_at||new Date())}</div></div>
              <div style={{marginLeft:"auto",fontSize:12,fontWeight:700,fontFamily:"Space Grotesk,sans-serif",color:t.pnl>0?"#4ade80":"#f87171"}}>{t.pnl>0?"+":"-"}${Math.abs(t.pnl).toFixed(2)}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ── FREE TAB ─────────────────────────────────────────────────────────────────
function FreeTab() {
  const [img,setImg]=useState(null)
  const [imgB64,setImgB64]=useState(null)
  const [sig,setSig]=useState(null)
  const [loading,setLoading]=useState(false)
  const [drag,setDrag]=useState(false)

  const loadImg=(file)=>{if(!file)return;const r=new FileReader();r.onload=e=>{setImg(e.target.result);setImgB64(e.target.result.split(",")[1])};r.readAsDataURL(file)}
  useEffect(()=>{
    const fn=e=>{const i=e.clipboardData?.items;if(!i)return;for(const x of i){if(x.type.startsWith("image/")){loadImg(x.getAsFile());return}}}
    window.addEventListener("paste",fn);return()=>window.removeEventListener("paste",fn)
  },[])
  const handlePaste=async()=>{
    try{const items=await navigator.clipboard.read();for(const item of items){const t=item.types.find(t=>t.startsWith("image/"));if(t){const b=await item.getType(t);loadImg(new File([b],"p.png",{type:t}));return}}alert("No image in clipboard.")}
    catch{alert("Use file upload.")}
  }
  const analyze=async()=>{
    if(!imgB64)return;setLoading(true)
    const res=await api("signal/free","POST",{imageBase64:imgB64})
    if(res.success)setSig(res.signal)
    setLoading(false)
  }

  return(
    <div>
      <div className="pt">Signal Generator</div>
      <div className="ps">Upload any chart — professional technical analysis</div>
      <div className="card">
        <div className={`uz ${drag?"drag":""}`} onDragOver={e=>{e.preventDefault();setDrag(true)}} onDragLeave={()=>setDrag(false)} onDrop={e=>{e.preventDefault();setDrag(false);loadImg(e.dataTransfer.files[0])}}>
          <div style={{fontSize:24,marginBottom:7}}>📊</div>
          <div className="uz-t">{img?"✓ Chart loaded":"Drop chart here or click to upload"}</div>
          <div className="uz-s">Any pair · Any timeframe · Any broker</div>
          <input type="file" accept="image/*" onChange={e=>loadImg(e.target.files[0])} style={{position:"absolute",inset:0,opacity:0,cursor:"pointer",width:"100%",height:"100%"}}/>
        </div>
        <button className="pbtn" onClick={handlePaste}>📋 Paste from Clipboard (Ctrl+V)</button>
        {img&&<img src={img} style={{width:"100%",borderRadius:8,border:"1px solid rgba(255,255,255,.05)",marginTop:9,maxHeight:160,objectFit:"cover"}} alt="chart"/>}
        {loading&&<div className="lrow"><div className="spin"/>Analyzing chart...</div>}
        <button className="btn-p" style={{marginTop:10}} onClick={analyze} disabled={!img||loading}>{loading?"Analyzing...":"Get Analysis →"}</button>
      </div>
      {sig&&(
        <div className="card">
          <div className="sigc">
            <div className="sig-top">
              <div><span className="sig-pair">{sig.pair}</span> <span className="sig-tf">{sig.timeframe}</span></div>
              <div style={{display:"flex",gap:5}}>
                {sig.confidence&&<span className={`conf-badge ${sig.confidence.toLowerCase()}`}>{sig.confidence}</span>}
                <span className={`bdg ${sig.direction==="BUY"?"buy":"sell"}`}>{sig.direction}</span>
              </div>
            </div>
            {sig.pattern&&<div className="sig-pat">📐 {sig.pattern}</div>}
            <div className="sig-grid">
              <div className="sg"><div className="sgl">Entry</div><div className="sgv c0">{sig.entry}</div></div>
              <div className="sg"><div className="sgl">Stop Loss</div><div className="sgv c1">{sig.sl}</div></div>
              <div className="sg"><div className="sgl">Take Profit</div><div className="sgv c2">{sig.tp}</div></div>
            </div>
            <div style={{marginTop:9}}><div className="sgl" style={{fontSize:9,color:"#1e293b",textTransform:"uppercase",letterSpacing:".6px",marginBottom:2}}>R:R</div><div className="sgv c4">1:{sig.rr}</div></div>
            {sig.keyLevels&&<div className="sig-kls" style={{marginTop:9}}>{sig.keyLevels.map((l,i)=><span key={i} className="klt">{l}</span>)}</div>}
            <div className="sig-ana" style={{marginTop:9}}>{sig.analysis}</div>
          </div>
          <div className="disc">⚠️ Educational purposes only. Not financial advice. Always verify and manage risk.</div>
        </div>
      )}
    </div>
  )
}

// ── PLAN TAB ─────────────────────────────────────────────────────────────────
function PlanTab({trades}) {
  const [cap,setCap]=useState("")
  const [goal,setGoal]=useState("")
  const [plan,setPlan]=useState(null)
  const [loading,setLoading]=useState(false)
  const profits=trades.filter(t=>t.status==="profit")
  const totalPnl=trades.reduce((s,t)=>s+parseFloat(t.pnl||0),0)
  const wr=trades.length?Math.round(profits.length/trades.length*100):0
  const gen=async()=>{
    if(!cap||!goal)return;setLoading(true)
    const res=await api("signal/plan","POST",{capital:cap,goal})
    if(res.success)setPlan(res.plan)
    setLoading(false)
  }
  const progress=plan?Math.min(100,Math.round(parseInt(cap)/parseInt(goal)*100)):0

  return(
    <div>
      <div className="pt">Trade Planner</div>
      <div className="ps">Enter capital & goal — get your personalized growth roadmap</div>
      {trades.length>0&&(
        <div className="card">
          <div style={{fontSize:12,fontWeight:600,color:"#e2e8f0",marginBottom:10}}>Your Performance</div>
          <div className="g2">
            <div className="m-box"><div className="m-lbl">Win Rate</div><div className="m-val" style={{color:wr>=55?"#4ade80":wr>=45?"#fbbf24":"#f87171"}}>{wr}%</div><div className="pbar"><div className="pfill" style={{width:`${wr}%`}}/></div></div>
            <div className="m-box"><div className="m-lbl">Total P&L</div><div className="m-val" style={{color:totalPnl>=0?"#4ade80":"#f87171"}}>{totalPnl>=0?"+":"-"}${Math.abs(totalPnl).toFixed(0)}</div></div>
            <div className="m-box"><div className="m-lbl">Wins</div><div className="m-val" style={{color:"#4ade80"}}>{profits.length}</div></div>
            <div className="m-box"><div className="m-lbl">Losses</div><div className="m-val" style={{color:"#f87171"}}>{trades.length-profits.length}</div></div>
          </div>
        </div>
      )}
      <div className="card">
        <div className="g2">
          <div className="ff"><label>Current Capital ($)</label><input type="number" placeholder="1000" value={cap} onChange={e=>setCap(e.target.value)}/></div>
          <div className="ff"><label>Target Capital ($)</label><input type="number" placeholder="10000" value={goal} onChange={e=>setGoal(e.target.value)}/></div>
        </div>
        {loading&&<div className="lrow"><div className="spin"/>Building roadmap...</div>}
        <button className="btn-p" style={{marginTop:10}} onClick={gen} disabled={!cap||!goal||loading}>{loading?"Building...":"Build My Roadmap →"}</button>
      </div>
      {plan&&(
        <div className="card">
          <div style={{fontSize:12,fontWeight:600,color:"#e2e8f0",marginBottom:11}}>Growth Roadmap</div>
          <div style={{marginBottom:12}}>
            <div style={{display:"flex",justifyContent:"space-between",fontSize:10,color:"#334155",marginBottom:4}}><span>${parseInt(cap).toLocaleString()}</span><span>Goal: ${parseInt(goal).toLocaleString()}</span></div>
            <div className="pbar" style={{height:6}}><div className="pfill" style={{width:`${progress}%`,height:6}}/></div>
            <div style={{fontSize:9,color:"#1e293b",marginTop:3,textAlign:"right"}}>{progress}% reached</div>
          </div>
          <div className="g2">
            <div className="m-box"><div className="m-lbl">Monthly Growth</div><div className="m-val">+{plan.monthlyGrowth}%</div><div className="pbar"><div className="pfill" style={{width:`${Math.min(100,parseFloat(plan.monthlyGrowth)*5)}%`}}/></div></div>
            <div className="m-box"><div className="m-lbl">Time to Goal</div><div className="m-val">{plan.months} months</div></div>
            <div className="m-box"><div className="m-lbl">Risk/Trade</div><div className="m-val" style={{color:"#fbbf24"}}>{plan.riskPerTrade}%</div></div>
            <div className="m-box"><div className="m-lbl">Trades/Week</div><div className="m-val">{plan.tradesPerWeek}</div></div>
            <div className="m-box"><div className="m-lbl">Daily Target</div><div className="m-val" style={{fontSize:14}}>+{plan.dailyGoal}%</div></div>
            <div className="m-box"><div className="m-lbl">Win Rate Needed</div><div className="m-val" style={{fontSize:14}}>{plan.winRateNeeded}%</div></div>
          </div>
          <div style={{marginTop:11,background:"rgba(59,130,246,.05)",border:"1px solid rgba(59,130,246,.1)",borderRadius:9,padding:"11px 12px"}}>
            <div style={{fontSize:9,color:"#1e293b",textTransform:"uppercase",letterSpacing:".5px",marginBottom:4}}>Analysis</div>
            <div style={{fontSize:11,color:"#64748b",lineHeight:1.7}}>{plan.advice}</div>
          </div>
        </div>
      )}
    </div>
  )
}

// ── NEWS TAB ─────────────────────────────────────────────────────────────────
function NewsTab({news,newsFilter,setNewsFilter,newsLoading,loadNews}) {
  const filtered=newsFilter==="all"?news:news.filter(n=>n.tag===newsFilter)
  return(
    <div>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:2}}>
        <div className="pt">Market News</div>
        <button className="bsm" onClick={loadNews} disabled={newsLoading}>{newsLoading?"Loading...":"↻ Refresh"}</button>
      </div>
      <div className="ps">Live trading news · Auto-updates every 2 hours</div>
      <div className="pills">
        {["all","forex","crypto","gold","stocks"].map(f=><button key={f} className={`pill ${newsFilter===f?"on":""}`} onClick={()=>setNewsFilter(f)}>{f==="all"?"All":f.toUpperCase()}</button>)}
      </div>
      {newsLoading&&<div className="card"><div style={{display:"flex",flexDirection:"column",gap:9}}>{[1,2,3,4].map(i=><div key={i} style={{background:"rgba(255,255,255,.03)",borderRadius:8,height:46,animation:"pulse 1.5s ease-in-out infinite"}}/>)}</div></div>}
      {!newsLoading&&filtered.length>0&&(
        <div className="card">
          {filtered.map((n,i)=>(
            <div key={n.id||i} style={{display:"flex",gap:9,padding:"11px 0",borderBottom:"1px solid rgba(255,255,255,.03)",alignItems:"flex-start"}}>
              <span className={`n-tag ${n.tag}`}>{n.label}</span>
              <div><div style={{fontSize:12,color:"#94a3b8",lineHeight:1.5}}>{n.text}</div><div style={{fontSize:9,color:"#1e293b",marginTop:2}}>{n.time||timeAgo(n.created_at)}</div></div>
            </div>
          ))}
        </div>
      )}
      {!newsLoading&&filtered.length===0&&(
        <div className="card"><div style={{textAlign:"center",padding:"24px 14px"}}><div style={{fontSize:28,marginBottom:8}}>📰</div><div style={{fontSize:11,color:"#334155",marginBottom:12}}>Click Refresh to load latest trading news.</div><button className="btn-p" onClick={loadNews}>Load News</button></div></div>
      )}
    </div>
  )
}

// ── COMMUNITY TAB ─────────────────────────────────────────────────────────────
function CommunityTab({user,owner,posts,setPosts,myFollowing,setMyFollowing}) {
  const [text,setText]=useState("")
  const [posting,setPosting]=useState(false)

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

  const toggleFollow=async(username)=>{
    if(!username||username===user.username)return
    const res=await api("follows","POST",{followerEmail:user.email,followingUsername:username})
    if(res.success){
      if(res.following)setMyFollowing(p=>[...p,username])
      else setMyFollowing(p=>p.filter(x=>x!==username))
    }
  }

  const [bg,tc]=randColor()

  return(
    <div>
      <div className="pt">Community</div>
      <div className="ps">Share market views · Follow traders · Build your network</div>
      <div className="card">
        <textarea className="post-inp" rows={3} placeholder="What is your market view today? Share your analysis, key levels, trade bias..." value={text} onChange={e=>setText(e.target.value)}/>
        {owner&&<div style={{fontSize:10,color:"#4ade80",marginTop:5,marginBottom:4,display:"flex",alignItems:"center",gap:5}}><VerifiedBadge size={10}/> Your post will be pinned automatically</div>}
        <button className="btn-p" style={{marginTop:8}} onClick={addPost} disabled={!text.trim()||posting}>{posting?"Posting...":"Post View →"}</button>
      </div>
      {posts.map(p=>(
        <div key={p.id} className={`post-card ${p.pinned?"pinned":""}`}>
          {p.pinned&&<div className="pin-bar">📌 PINNED</div>}
          <div className="post-hd">
            <div className="post-av" style={{background:p.users?.is_owner?"rgba(34,197,94,.1)":bg,color:p.users?.is_owner?"#4ade80":tc}}>
              {p.users?.pic?<img src={p.users.pic} alt="" style={{width:"100%",height:"100%",objectFit:"cover"}}/>:initials(p.user_name||"U")}
            </div>
            <div style={{flex:1}}>
              <div style={{fontSize:12,fontWeight:600,color:"#e2e8f0",display:"flex",alignItems:"center",gap:5,flexWrap:"wrap"}}>
                @{p.username}
                {p.users?.is_owner&&<span style={{display:"inline-flex",alignItems:"center",gap:3,fontSize:9,background:"rgba(34,197,94,.1)",color:"#4ade80",border:"1px solid rgba(34,197,94,.2)",borderRadius:10,padding:"1px 6px",fontWeight:700}}><VerifiedBadge size={9}/>OWNER</span>}
              </div>
              <div style={{fontSize:9,color:"#1e293b"}}>{timeAgo(p.created_at)}</div>
            </div>
            <div style={{display:"flex",gap:4,alignItems:"center",flexShrink:0}}>
              {p.username!==user.username&&(
                <button className={`follow-btn ${myFollowing.includes(p.username)?"following":"follow"}`} onClick={()=>toggleFollow(p.username)}>
                  {myFollowing.includes(p.username)?"Following":"+ Follow"}
                </button>
              )}
              {owner&&(
                <>
                  <button onClick={()=>pinPost(p.id,!p.pinned)} style={{background:p.pinned?"rgba(234,179,8,.1)":"rgba(0,0,0,.2)",border:`1px solid ${p.pinned?"rgba(234,179,8,.2)":"rgba(255,255,255,.06)"}`,color:p.pinned?"#fbbf24":"#334155",padding:"3px 7px",borderRadius:5,fontSize:9,cursor:"pointer",fontFamily:"Inter,sans-serif"}}>{p.pinned?"Unpin":"📌"}</button>
                  <button className="bdanger" style={{padding:"3px 7px",fontSize:9}} onClick={()=>deletePost(p.id)}>✕</button>
                </>
              )}
            </div>
          </div>
          <div style={{fontSize:12,color:"#64748b",lineHeight:1.7,marginBottom:10}}>{p.text}</div>
          <div style={{display:"flex",gap:12}}>
            <button className="vbtn agree" onClick={()=>vote(p.id,"agree")}>👍 {p.agree_count||0}</button>
            <button className="vbtn dis" onClick={()=>vote(p.id,"disagree")}>👎 {p.disagree_count||0}</button>
          </div>
        </div>
      ))}
    </div>
  )
}

// ── PROFILE TAB ──────────────────────────────────────────────────────────────
function ProfileTab({user,setUser,owner,posts,myFollowing,onLogout}) {
  const [editMode,setEditMode]=useState(false)
  const [name,setName]=useState(user.name)
  const [newPic,setNewPic]=useState(null)
  const [saving,setSaving]=useState(false)
  const myPosts=posts.filter(p=>p.username===user.username)
  const followers=0 // Would need API call

  const saveProfile=async()=>{
    setSaving(true)
    const updates={name}
    if(newPic)updates.pic=newPic
    const res=await api("auth/update-profile","POST",{email:user.email,...updates})
    if(res.success){setUser(res.user);setEditMode(false)}
    setSaving(false)
  }

  return(
    <div>
      <div className="profile-hdr">
        <div className="p-av-big" style={{background:owner?"rgba(34,197,94,.15)":"rgba(59,130,246,.15)"}}>
          {(newPic||user.pic)?<img src={newPic||user.pic} alt="" style={{width:"100%",height:"100%",objectFit:"cover"}}/>:<span style={{color:owner?"#4ade80":"#60a5fa",fontFamily:"Space Grotesk,sans-serif",fontSize:22,fontWeight:700}}>{initials(user.name)}</span>}
        </div>
        <div className="p-name">{user.name} {owner&&<VerifiedBadge size={16}/>}</div>
        <div className="p-un">@{user.username}</div>
        <div className="p-stats">
          <div><div className="pst-v">{myPosts.length}</div><div className="pst-l">Posts</div></div>
          <div><div className="pst-v">{followers}</div><div className="pst-l">Followers</div></div>
          <div><div className="pst-v">{myFollowing.length}</div><div className="pst-l">Following</div></div>
        </div>
        <button className="bsm" style={{marginTop:11}} onClick={()=>setEditMode(!editMode)}>{editMode?"Cancel":"Edit Profile"}</button>
      </div>
      {editMode&&(
        <div className="card">
          <div style={{fontSize:12,fontWeight:600,color:"#e2e8f0",marginBottom:11}}>Edit Profile</div>
          <div className="pic-row">
            <label className="pic-circle">
              {(newPic||user.pic)?<img src={newPic||user.pic} alt="" style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover",borderRadius:"50%"}}/>:"📷"}
              <input type="file" accept="image/*" style={{display:"none"}} onChange={e=>{if(e.target.files[0]){const r=new FileReader();r.onload=ev=>setNewPic(ev.target.result);r.readAsDataURL(e.target.files[0])}}}/>
            </label>
            <div><div style={{fontSize:12,fontWeight:600,color:"#e2e8f0",marginBottom:2}}>Change Photo</div><div style={{fontSize:10,color:"#334155"}}>Click to upload</div></div>
          </div>
          <div className="fl2"><label>Display Name</label><input value={name} onChange={e=>setName(e.target.value)}/></div>
          <button className="btn-p" onClick={saveProfile} disabled={saving}>{saving?"Saving...":"Save Changes →"}</button>
        </div>
      )}
      <div className="card">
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
      <div style={{marginTop:3,padding:"11px",background:"rgba(239,68,68,.07)",border:"1px solid rgba(239,68,68,.15)",borderRadius:9,textAlign:"center",fontSize:11,color:"#64748b"}}>
        ⚠️ This platform provides educational content only. Not financial advice. Trading involves significant risk of loss.
      </div>
      <button onClick={onLogout} style={{width:"100%",background:"rgba(239,68,68,.07)",border:"1px solid rgba(239,68,68,.15)",color:"#f87171",padding:"11px",borderRadius:9,fontSize:12,cursor:"pointer",fontFamily:"Inter,sans-serif",marginTop:8}}>Logout</button>
    </div>
  )
}
