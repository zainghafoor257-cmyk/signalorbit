import { useState, useEffect, useRef } from 'react'
import Head from 'next/head'
import { useRouter } from 'next/router'

const UNAME_WORDS = ["trader","fx","pip","gold","signal","orbit","pro","elite"]

function genSuggestions(base, taken=[]) {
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

async function api(path, method="GET", body=null) {
  const opts = { method, headers: {"Content-Type":"application/json"} }
  if(body) opts.body = JSON.stringify(body)
  const res = await fetch(`/api/${path}`, opts)
  return res.json()
}

export default function Signup() {
  const router = useRouter()
  const [screen, setScreen] = useState("signup")
  const [name,setName]=useState("")
  const [email,setEmail]=useState("")
  const [username,setUsername]=useState("")
  const [pic,setPic]=useState(null)
  const [otp,setOtp]=useState(["","","","","",""])
  const [pw,setPw]=useState("")
  const [cpw,setCpw]=useState("")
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
      else{setUnameStatus("taken");setUnameSuggestions(genSuggestions(name||v,[v]))}
    },500)
  }

  const sendOtp = async() => {
    if(!name.trim())return setErr("Enter your full name")
    if(!email.includes("@"))return setErr("Enter a valid email")
    if(!username||username.length<3)return setErr("Username must be at least 3 characters")
    if(unameStatus==="taken")return setErr("Username is taken")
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
    localStorage.setItem("so_user",JSON.stringify(res.user))
    router.push("/dashboard")
  }

  const handleOtp=(i,v)=>{
    if(!/^\d*$/.test(v))return
    const n=[...otp];n[i]=v.slice(-1);setOtp(n)
    if(v&&i<5){setTimeout(()=>otpRefs.current[i+1]?.focus(),10)}
  }
  const handleOtpKey=(i,e)=>{
    if(e.key==="Backspace"&&!otp[i]&&i>0){
      const n=[...otp];n[i-1]="";setOtp(n)
      setTimeout(()=>otpRefs.current[i-1]?.focus(),10)
    }
  }

  const step={signup:1,otp:2,password:3}[screen]||0

  return(
    <>
      <Head><title>Create Account — SignalOrbit</title></Head>
      <div style={{background:"#04060e",minHeight:"100vh",fontFamily:"Inter,sans-serif",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"28px 18px"}}>
        <div style={{textAlign:"center",marginBottom:24}}>
          <div style={{width:46,height:46,background:"linear-gradient(135deg,#3b82f6,#8b5cf6)",borderRadius:12,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,margin:"0 auto 10px",boxShadow:"0 8px 24px rgba(59,130,246,.25)"}}>📡</div>
          <div style={{fontFamily:"Space Grotesk,sans-serif",fontSize:22,fontWeight:700,color:"#f8fafc"}}>Signal<span style={{color:"#3b82f6"}}>Orbit</span></div>
        </div>
        <div style={{background:"rgba(13,17,30,.9)",backdropFilter:"blur(20px)",border:"1px solid rgba(255,255,255,.06)",borderRadius:18,padding:"22px 20px",width:"100%",maxWidth:400,boxShadow:"0 24px 48px rgba(0,0,0,.5)"}}>

          <div style={{display:"flex",gap:4,marginBottom:16}}>
            {[1,2,3].map(i=><div key={i} style={{height:3,borderRadius:3,flex:1,background:i<step?"#22c55e":i===step?"#3b82f6":"#1e293b"}}/>)}
          </div>

          {screen==="signup"&&<>
            <div style={{fontFamily:"Space Grotesk,sans-serif",fontSize:16,fontWeight:700,color:"#f1f5f9",marginBottom:3}}>Create Account</div>
            <div style={{fontSize:11,color:"#334155",marginBottom:18}}>Verify with email OTP.</div>
            {err&&<div style={{padding:"10px 12px",borderRadius:8,fontSize:11,marginBottom:11,border:"1px solid rgba(239,68,68,.2)",background:"rgba(239,68,68,.07)",color:"#fca5a5"}}>{err}</div>}

            <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:12}}>
              <label style={{width:54,height:54,borderRadius:"50%",border:"2px dashed rgba(59,130,246,.3)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,cursor:"pointer",background:"rgba(0,0,0,.3)",flexShrink:0,overflow:"hidden",position:"relative"}}>
                {pic?<img src={pic} alt="" style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover",borderRadius:"50%"}}/>:"📷"}
                <input type="file" accept="image/*" style={{display:"none"}} onChange={e=>{if(e.target.files[0]){const r=new FileReader();r.onload=ev=>setPic(ev.target.result);r.readAsDataURL(e.target.files[0])}}}/>
              </label>
              <div><div style={{fontSize:12,fontWeight:600,color:"#e2e8f0",marginBottom:2}}>Profile Photo</div><div style={{fontSize:10,color:"#334155"}}>Optional</div></div>
            </div>

            <div style={{marginBottom:12}}>
              <div style={{fontSize:10,fontWeight:600,color:"#334155",marginBottom:4,textTransform:"uppercase",letterSpacing:".5px"}}>Full Name</div>
              <input placeholder="e.g. Zain Ghafoor" value={name} onChange={e=>setName(e.target.value)} style={{width:"100%",background:"rgba(0,0,0,.4)",border:"1px solid rgba(255,255,255,.06)",color:"#e2e8f0",padding:"10px 12px",borderRadius:9,fontSize:13,fontFamily:"Inter,sans-serif",outline:"none"}}/>
            </div>
            <div style={{marginBottom:12}}>
              <div style={{fontSize:10,fontWeight:600,color:"#334155",marginBottom:4,textTransform:"uppercase",letterSpacing:".5px"}}>Email Address</div>
              <input type="email" placeholder="you@gmail.com" value={email} onChange={e=>setEmail(e.target.value)} style={{width:"100%",background:"rgba(0,0,0,.4)",border:"1px solid rgba(255,255,255,.06)",color:"#e2e8f0",padding:"10px 12px",borderRadius:9,fontSize:13,fontFamily:"Inter,sans-serif",outline:"none"}}/>
            </div>
            <div style={{marginBottom:12}}>
              <div style={{fontSize:10,fontWeight:600,color:"#334155",marginBottom:4,textTransform:"uppercase",letterSpacing:".5px"}}>Username</div>
              <input placeholder="e.g. zaintrader" value={username} onChange={e=>checkUsername(e.target.value)} style={{width:"100%",background:"rgba(0,0,0,.4)",border:`1px solid ${unameStatus==="taken"?"rgba(239,68,68,.4)":unameStatus==="ok"?"rgba(34,197,94,.4)":"rgba(255,255,255,.06)"}`,color:"#e2e8f0",padding:"10px 12px",borderRadius:9,fontSize:13,fontFamily:"Inter,sans-serif",outline:"none"}}/>
              {unameStatus==="checking"&&<div style={{fontSize:10,marginTop:3,color:"#60a5fa"}}>Checking...</div>}
              {unameStatus==="taken"&&<div style={{fontSize:10,marginTop:3,color:"#f87171"}}>❌ @{username} is taken</div>}
              {unameStatus==="ok"&&<div style={{fontSize:10,marginTop:3,color:"#4ade80"}}>✓ @{username} is available!</div>}
              {unameSuggestions.length>0&&<div style={{display:"flex",flexWrap:"wrap",gap:4,marginTop:5}}>{unameSuggestions.map(s=><button key={s} onClick={()=>{setUsername(s);setUnameStatus("ok");setUnameSuggestions([])}} style={{background:"rgba(59,130,246,.1)",border:"1px solid rgba(59,130,246,.2)",color:"#60a5fa",padding:"2px 8px",borderRadius:5,fontSize:10,cursor:"pointer",fontFamily:"Inter,sans-serif"}}>@{s}</button>)}</div>}
            </div>
            <div style={{display:"flex",alignItems:"flex-start",gap:9,margin:"10px 0",fontSize:11,color:"#64748b",lineHeight:1.5}}>
              <input type="checkbox" id="agree" checked={agreed} onChange={e=>setAgreed(e.target.checked)} style={{marginTop:2,flexShrink:0}}/>
              <label htmlFor="agree">I agree to the <a href="/terms" target="_blank" style={{color:"#3b82f6"}}>Terms & Conditions</a> and <a href="/privacy" target="_blank" style={{color:"#3b82f6"}}>Privacy Policy</a>. Educational purposes only.</label>
            </div>
            <button onClick={sendOtp} disabled={loading||unameStatus==="taken"||!agreed} style={{width:"100%",background:"linear-gradient(135deg,#2563eb,#7c3aed)",color:"#fff",border:"none",padding:12,borderRadius:10,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"Inter,sans-serif",marginTop:4,opacity:loading||unameStatus==="taken"||!agreed?0.4:1}}>{loading?"Sending OTP...":"Send Verification Code →"}</button>
            <div style={{textAlign:"center",marginTop:14,fontSize:11,color:"#334155"}}>Already have an account? <a href="/login" style={{color:"#3b82f6",fontWeight:600}}>Login</a></div>
          </>}

          {screen==="otp"&&<>
            <div style={{fontFamily:"Space Grotesk,sans-serif",fontSize:16,fontWeight:700,color:"#f1f5f9",marginBottom:3}}>Check Your Email</div>
            <div style={{fontSize:11,color:"#334155",marginBottom:18}}>6-digit code sent to <strong style={{color:"#3b82f6"}}>{email}</strong></div>
            {info&&<div style={{padding:"10px 12px",borderRadius:8,fontSize:11,marginBottom:11,border:"1px solid rgba(59,130,246,.2)",background:"rgba(59,130,246,.07)",color:"#93c5fd"}}>{info}</div>}
            {err&&<div style={{padding:"10px 12px",borderRadius:8,fontSize:11,marginBottom:11,border:"1px solid rgba(239,68,68,.2)",background:"rgba(239,68,68,.07)",color:"#fca5a5"}}>{err}</div>}
            <div style={{display:"flex",gap:7,justifyContent:"center",margin:"14px 0"}}>
              {otp.map((v,i)=>(
                <input key={i} maxLength={1} value={v} ref={el=>otpRefs.current[i]=el}
                  onChange={e=>handleOtp(i,e.target.value)} onKeyDown={e=>handleOtpKey(i,e)}
                  style={{width:44,height:50,background:"rgba(0,0,0,.4)",border:"1.5px solid rgba(255,255,255,.07)",borderRadius:10,textAlign:"center",fontSize:20,fontWeight:700,color:"#3b82f6",fontFamily:"Space Grotesk,sans-serif",outline:"none"}}/>
              ))}
            </div>
            <div style={{textAlign:"center",fontSize:11,color:"#334155",marginBottom:10}}>
              {timer>0?`Resend in ${timer}s`:<button onClick={sendOtp} style={{background:"none",border:"none",color:"#3b82f6",fontSize:11,cursor:"pointer",fontFamily:"Inter,sans-serif",fontWeight:600}}>Resend Code</button>}
            </div>
            <button onClick={verifyOtp} disabled={loading} style={{width:"100%",background:"linear-gradient(135deg,#2563eb,#7c3aed)",color:"#fff",border:"none",padding:12,borderRadius:10,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"Inter,sans-serif",opacity:loading?0.4:1}}>{loading?"Verifying...":"Verify & Continue →"}</button>
            <button onClick={()=>setScreen("signup")} style={{width:"100%",background:"transparent",border:"1px solid rgba(255,255,255,.07)",color:"#475569",padding:11,borderRadius:10,fontSize:13,cursor:"pointer",fontFamily:"Inter,sans-serif",marginTop:8}}>Back</button>
          </>}

          {screen==="password"&&<>
            <div style={{fontFamily:"Space Grotesk,sans-serif",fontSize:16,fontWeight:700,color:"#f1f5f9",marginBottom:3}}>Create Password</div>
            <div style={{fontSize:11,color:"#334155",marginBottom:18}}>Set a strong password.</div>
            <div style={{padding:"10px 12px",borderRadius:8,fontSize:11,marginBottom:11,border:"1px solid rgba(34,197,94,.2)",background:"rgba(34,197,94,.07)",color:"#86efac"}}>✓ Email verified!</div>
            {err&&<div style={{padding:"10px 12px",borderRadius:8,fontSize:11,marginBottom:11,border:"1px solid rgba(239,68,68,.2)",background:"rgba(239,68,68,.07)",color:"#fca5a5"}}>{err}</div>}
            <div style={{marginBottom:12}}>
              <div style={{fontSize:10,fontWeight:600,color:"#334155",marginBottom:4,textTransform:"uppercase",letterSpacing:".5px"}}>Password</div>
              <input type="password" placeholder="Minimum 6 characters" value={pw} onChange={e=>setPw(e.target.value)} style={{width:"100%",background:"rgba(0,0,0,.4)",border:"1px solid rgba(255,255,255,.06)",color:"#e2e8f0",padding:"10px 12px",borderRadius:9,fontSize:13,fontFamily:"Inter,sans-serif",outline:"none"}}/>
            </div>
            <div style={{marginBottom:12}}>
              <div style={{fontSize:10,fontWeight:600,color:"#334155",marginBottom:4,textTransform:"uppercase",letterSpacing:".5px"}}>Confirm Password</div>
              <input type="password" placeholder="Repeat password" value={cpw} onChange={e=>setCpw(e.target.value)} style={{width:"100%",background:"rgba(0,0,0,.4)",border:"1px solid rgba(255,255,255,.06)",color:"#e2e8f0",padding:"10px 12px",borderRadius:9,fontSize:13,fontFamily:"Inter,sans-serif",outline:"none"}}/>
            </div>
            <button onClick={createAccount} disabled={loading} style={{width:"100%",background:"linear-gradient(135deg,#2563eb,#7c3aed)",color:"#fff",border:"none",padding:12,borderRadius:10,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"Inter,sans-serif",opacity:loading?0.4:1}}>{loading?"Creating Account...":"Create Account →"}</button>
          </>}
        </div>
        <div style={{textAlign:"center",marginTop:14,fontSize:10,color:"#1e293b"}}>⚠️ Not financial advice · <a href="/terms" style={{color:"#1e293b"}}>Terms</a> · <a href="/privacy" style={{color:"#1e293b"}}>Privacy</a></div>
      </div>
    </>
  )
}
