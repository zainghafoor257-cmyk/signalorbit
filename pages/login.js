import { useState } from 'react'
import Head from 'next/head'
import { useRouter } from 'next/router'

async function api(path, method="GET", body=null) {
  const opts = { method, headers: {"Content-Type":"application/json"} }
  if(body) opts.body = JSON.stringify(body)
  const res = await fetch(`/api/${path}`, opts)
  return res.json()
}

export default function Login() {
  const router = useRouter()
  const [email,setEmail]=useState("")
  const [pw,setPw]=useState("")
  const [err,setErr]=useState("")
  const [loading,setLoading]=useState(false)

  const doLogin = async() => {
    if(!email||!pw)return setErr("Enter email and password")
    setLoading(true)
    const res=await api("auth/login","POST",{email,password:pw})
    setLoading(false)
    if(!res.success)return setErr(res.error||"Login failed")
    localStorage.setItem("so_user",JSON.stringify(res.user))
    router.push("/dashboard")
  }

  const inp=(props)=>({...props,style:{width:"100%",background:"rgba(0,0,0,.4)",border:"1px solid rgba(255,255,255,.06)",color:"#e2e8f0",padding:"10px 12px",borderRadius:9,fontSize:13,fontFamily:"Inter,sans-serif",outline:"none",...props.style}})

  return(
    <>
      <Head><title>Login — SignalOrbit</title></Head>
      <div style={{background:"radial-gradient(ellipse at 50% 0%,rgba(59,130,246,.07),transparent 65%) #04060e",minHeight:"100vh",fontFamily:"Inter,sans-serif",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"28px 18px"}}>
        <div style={{textAlign:"center",marginBottom:24}}>
          <div style={{width:46,height:46,background:"linear-gradient(135deg,#3b82f6,#8b5cf6)",borderRadius:12,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,margin:"0 auto 10px",boxShadow:"0 8px 24px rgba(59,130,246,.25)"}}>📡</div>
          <div style={{fontFamily:"Space Grotesk,sans-serif",fontSize:22,fontWeight:700,color:"#f8fafc"}}>Signal<span style={{color:"#3b82f6"}}>Orbit</span></div>
        </div>
        <div style={{background:"rgba(13,17,30,.9)",backdropFilter:"blur(20px)",border:"1px solid rgba(255,255,255,.06)",borderRadius:18,padding:"22px 20px",width:"100%",maxWidth:400,boxShadow:"0 24px 48px rgba(0,0,0,.5)"}}>
          <div style={{fontFamily:"Space Grotesk,sans-serif",fontSize:16,fontWeight:700,color:"#f1f5f9",marginBottom:3}}>Welcome Back</div>
          <div style={{fontSize:11,color:"#334155",marginBottom:18}}>Login to your SignalOrbit account.</div>
          {err&&<div style={{padding:"10px 12px",borderRadius:8,fontSize:11,marginBottom:11,border:"1px solid rgba(239,68,68,.2)",background:"rgba(239,68,68,.07)",color:"#fca5a5"}}>{err}</div>}
          <div style={{marginBottom:12}}><div style={{fontSize:10,fontWeight:600,color:"#334155",marginBottom:4,textTransform:"uppercase",letterSpacing:".5px"}}>Email</div><input {...inp({type:"email",placeholder:"you@gmail.com",value:email,onChange:e=>setEmail(e.target.value)})}/></div>
          <div style={{marginBottom:12}}><div style={{fontSize:10,fontWeight:600,color:"#334155",marginBottom:4,textTransform:"uppercase",letterSpacing:".5px"}}>Password</div><input {...inp({type:"password",placeholder:"Your password",value:pw,onChange:e=>setPw(e.target.value)})}/></div>
          <button onClick={doLogin} disabled={loading} style={{width:"100%",background:"linear-gradient(135deg,#2563eb,#7c3aed)",color:"#fff",border:"none",padding:12,borderRadius:10,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"Inter,sans-serif",opacity:loading?.4:1,marginTop:4}}>{loading?"Logging in...":"Login →"}</button>
          <div style={{textAlign:"center",marginTop:14,fontSize:11,color:"#334155"}}>No account? <a href="/signup" style={{color:"#3b82f6",fontWeight:600}}>Create free</a></div>
        </div>
      </div>
    </>
  )
}
