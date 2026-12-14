import {useEffect,useMemo,useState} from 'react';import * as XLSX from 'xlsx';
import {BarChart,Bar,LineChart,Line,XAxis,YAxis,Tooltip,ResponsiveContainer,CartesianGrid} from 'recharts';
import {COMPANIES,CATEGORIES} from './data.js';import {watch,remove,login,logout,watchAuth,live} from './db.js';import {Header} from './Feedback.jsx';
const short=c=>c.replace(' – Wire Harness Division','');const avg=a=>a.length?(a.reduce((s,x)=>s+x.starRating,0)/a.length).toFixed(2):'0.00';
const count=(a,k,keys)=>keys.map(n=>({name:n,value:a.filter(x=>x[k]===n).length}));
function Login(){const [m,setM]=useState(''),[p,setP]=useState(''),[e,setE]=useState(''),[b,setB]=useState(0),[t,setT]=useState(0);
  async function go(ev){ev.preventDefault();if(Date.now()<t)return setE('Too many attempts. Wait 30 seconds.');setE('');
    try{await login(m.trim(),p)}catch{const n=b+1;setB(n);if(n>=5){setT(Date.now()+30000);setB(0)}setE('Sign-in failed. Check your email and password.')}}
  return <main className="wrap"><Header small/><section className="card"><h1>STAFF <b>LOGIN</b></h1><div className="orn">✦</div>
    <form onSubmit={go}><div className="fld"><label>Email</label><input type="email" value={m} onChange={x=>setM(x.target.value)} autoComplete="username"/></div>
    <div className="fld"><label>Password</label><input type="password" value={p} onChange={x=>setP(x.target.value)} autoComplete="current-password"/></div>
    {e&&<p className="fail">{e}</p>}<button className="btn">SIGN IN</button></form><p className="lead"><a href="#">← Back to feedback form</a></p></section></main>}
function Dash({user}){
  const [all,setAll]=useState(null),[err,setErr]=useState(''),[q,setQ]=useState(''),[co,setCo]=useState(''),[ca,setCa]=useState(''),[d1,setD1]=useState(''),[d2,setD2]=useState(''),[sel,setSel]=useState(null),[del,setDel]=useState(null),[pg,setPg]=useState(0);
  useEffect(()=>watch(setAll,x=>setErr(x.code==='permission-denied'?'This account is not authorised to view feedback.':'Could not load data.')),[]);
  const rows=useMemo(()=>(all||[]).filter(x=>(!q||(x.visitorName+' '+x.organization).toLowerCase().includes(q.toLowerCase()))&&(!co||x.selectedCompany===co)&&(!ca||x.feedbackCategory===ca)&&(!d1||x.submissionDate>=d1)&&(!d2||x.submissionDate<=d2)),[all,q,co,ca,d1,d2]);
  useEffect(()=>setPg(0),[q,co,ca,d1,d2]);
  if(err)return <main className="wrap"><Header small/><section className="card"><p className="fail">{err}</p><button className="btn" onClick={logout}>SIGN OUT</button></section></main>;
  if(!all)return <main className="wrap"><Header small/><p className="lead">Loading…</p></main>;
  const A=all,days=[...new Set(A.map(x=>x.submissionDate))].sort().map(d=>({name:d.slice(5),value:A.filter(x=>x.submissionDate===d).length}));
  const exp=ext=>{const data=rows.map(x=>({ID:x.feedbackId,Name:x.visitorName,Organization:x.organization,Email:x.email,Contact:x.contactNumber,Country:x.country,Company:x.selectedCompany,Category:x.feedbackCategory,Rating:x.starRating,Message:x.feedbackMessage,Date:x.submissionDate,Time:x.submissionTime}));
    const ws=XLSX.utils.json_to_sheet(data),name='accolade-feedback-'+new Date().toISOString().slice(0,10);
    if(ext==='csv'){const u=URL.createObjectURL(new Blob(['\uFEFF'+XLSX.utils.sheet_to_csv(ws)],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=u;a.download=name+'.csv';a.click();URL.revokeObjectURL(u)}
    else{const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Feedback');XLSX.writeFile(wb,name+'.xlsx')}};
  const ch=(t,data,line)=><div className="card ch"><h3>{t}</h3><ResponsiveContainer width="100%" height={210}>{line?
    <LineChart data={data}><CartesianGrid stroke="#ffffff22"/><XAxis dataKey="name" stroke="#9fb2dc" fontSize={11}/><YAxis allowDecimals={false} stroke="#9fb2dc" fontSize={11}/><Tooltip cursor={{fill:"#ffffff14"}} contentStyle={{background:"#00184c",border:"1px solid #c9a44c",borderRadius:10,color:"#fff"}} itemStyle={{color:"#e6c775"}} labelStyle={{color:"#fff"}}/><Line dataKey="value" stroke="#e6c775" strokeWidth={3}/></LineChart>:
    <BarChart data={data}><CartesianGrid stroke="#ffffff22"/><XAxis dataKey="name" stroke="#9fb2dc" fontSize={10} interval={0}/><YAxis allowDecimals={false} stroke="#9fb2dc" fontSize={11}/><Tooltip cursor={{fill:"#ffffff14"}} contentStyle={{background:"#00184c",border:"1px solid #c9a44c",borderRadius:10,color:"#fff"}} itemStyle={{color:"#e6c775"}} labelStyle={{color:"#fff"}}/><Bar dataKey="value" fill="#c9a44c" radius={[6,6,0,0]}/></BarChart>}</ResponsiveContainer></div>;
  const page=rows.slice(pg*10,pg*10+10);
  return <main className="wrap wide"><Header small/><div className="bar"><b>Dashboard</b><a href="#" style={{fontSize:12}}>← Form</a><span>{live?user.email:'Demo'}</span><button className="btn sm line" onClick={logout}>Sign out</button></div>
    <div className="stats">{[['Total Feedback',A.length],['Total Visitors',new Set(A.map(x=>x.email)).size],['Average Rating',avg(A)+' ★']].map(([l,v])=><div className="card st" key={l}><b>{v}</b><span>{l}</span></div>)}</div>
    <div className="charts">{ch('Rating distribution',[1,2,3,4,5].map(n=>({name:n+'★',value:A.filter(x=>x.starRating===n).length})))}{ch('Company-wise feedback',count(A,'selectedCompany',COMPANIES).map(x=>({...x,name:short(x.name).split(' ')[0]})))}
      {ch('Feedback categories',count(A,'feedbackCategory',CATEGORIES).map(x=>({...x,name:x.name.split(' ')[0]})))}{ch('Daily submissions',days,true)}</div>
    <div className="card"><h3>Recent submissions</h3>{A.slice(0,10).map(x=><div className="rec" key={x.feedbackId}><b>{x.visitorName}</b> <span>{short(x.selectedCompany)} · {'★'.repeat(x.starRating)}</span><small>{x.submissionDate} {x.submissionTime}</small></div>)}{!A.length&&<p className="lead">No feedback yet.</p>}</div>
    <div className="card"><h3>All feedback ({rows.length})</h3><div className="filters">
      <input placeholder="Search name or company" value={q} onChange={e=>setQ(e.target.value)}/>
      <select value={co} onChange={e=>setCo(e.target.value)}><option value="">All companies</option>{COMPANIES.map(c=><option key={c}>{c}</option>)}</select>
      <select value={ca} onChange={e=>setCa(e.target.value)}><option value="">All categories</option>{CATEGORIES.map(c=><option key={c}>{c}</option>)}</select>
      <input type="date" value={d1} onChange={e=>setD1(e.target.value)} aria-label="From"/><input type="date" value={d2} onChange={e=>setD2(e.target.value)} aria-label="To"/></div>
      <div className="exp"><button className="btn sm" onClick={()=>exp('xlsx')}>Export Excel</button><button className="btn sm line" onClick={()=>exp('csv')}>Export CSV</button></div>
      <div className="tbl">{page.map(x=><div className="tr" key={x.feedbackId}><div onClick={()=>setSel(x)}><b>{x.visitorName}</b><span>{x.organization||'—'} · {x.country}</span><span>{short(x.selectedCompany)} · {x.feedbackCategory}</span></div>
        <div className="rt"><em>{'★'.repeat(x.starRating)}</em><small>{x.submissionDate}</small><button className="x" onClick={()=>setDel(x)}>Delete</button></div></div>)}{!rows.length&&<p className="lead">No matching feedback.</p>}</div>
      <div className="pgr"><button disabled={!pg} onClick={()=>setPg(pg-1)}>‹</button><span>{pg+1} / {Math.max(1,Math.ceil(rows.length/10))}</span><button disabled={(pg+1)*10>=rows.length} onClick={()=>setPg(pg+1)}>›</button></div></div>
    {sel&&<div className="modal" onClick={()=>setSel(null)}><div className="card" onClick={e=>e.stopPropagation()}><h3>{sel.visitorName}</h3>
      {[['Organization',sel.organization],['Email',sel.email],['Contact',sel.contactNumber],['Country',sel.country],['Company',sel.selectedCompany],['Category',sel.feedbackCategory],['Rating','★'.repeat(sel.starRating)],['Submitted',sel.submissionDate+' '+sel.submissionTime],['ID',sel.feedbackId]].map(([k,v])=><p className="kv" key={k}><span>{k}</span>{v||'—'}</p>)}
      <p className="msg">{sel.feedbackMessage||'(no message)'}</p><button className="btn sm" onClick={()=>setSel(null)}>Close</button></div></div>}
    {del&&<div className="modal"><div className="card"><h3>Delete this feedback?</h3><p className="lead">From {del.visitorName}. This cannot be undone.</p>
      <button className="btn sm line" onClick={()=>setDel(null)}>Cancel</button><button className="btn sm dng" onClick={async()=>{await remove(del.feedbackId);setDel(null)}}>Delete</button></div></div>}</main>}
export default function Admin(){const [u,setU]=useState(undefined);useEffect(()=>watchAuth(x=>setU(x)),[]);
  if(u===undefined)return <p className="lead" style={{padding:40}}>Loading…</p>;return u?<Dash user={u}/>:<Login/>}
