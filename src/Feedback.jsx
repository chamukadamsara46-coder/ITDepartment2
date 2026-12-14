import {useRef,useState} from 'react';import {COMPANIES,CATEGORIES,COUNTRIES,nowCol} from './data.js';import {submit} from './db.js';
const EMPTY={visitorName:'',organization:'',email:'',contactNumber:'',country:'Sri Lanka',selectedCompany:'',feedbackCategory:'',starRating:0,feedbackMessage:''};
async function fingerprint(s){try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,40)}catch{let h=5381;for(const c of s)h=(h*33^c.charCodeAt(0))>>>0;return 'f'+h}}
function check(f){const e={};
  if(f.visitorName.trim().length<2)e.visitorName='Please enter your full name';
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email.trim()))e.email='Please enter a valid email address';
  if(f.contactNumber&&!/^[+\d][\d\s()-]{6,20}$/.test(f.contactNumber.trim()))e.contactNumber='Please enter a valid contact number';
  if(!f.country)e.country='Please select your country';
  if(!f.selectedCompany)e.selectedCompany='Please select a company';
  if(!f.feedbackCategory)e.feedbackCategory='Please select a category';
  if(!f.starRating)e.starRating='Please choose a rating';return e}
export function Header({small}){return <header className={'hd'+(small?' sm':'')}><img src="accolade-logo.png" alt="Accolade Ventures" className="logo"/>
  <p className="k">Sri Lanka Expo 2027</p><p className="meta">14–17 January 2027 · BMICH, Colombo</p></header>}
function Stars({v,on}){const [h,setH]=useState(0);return <div className="stars" role="radiogroup" aria-label="Rating" onMouseLeave={()=>setH(0)}>
  {[1,2,3,4,5].map(n=><button type="button" key={n} role="radio" aria-checked={v===n} aria-label={n+' star'} className={n<=(h||v)?'on':''} onMouseEnter={()=>setH(n)} onClick={()=>on(n)}>★</button>)}</div>}
export default function Feedback(){
  const [f,setF]=useState(EMPTY),[err,setErr]=useState({}),[busy,setBusy]=useState(false),[done,setDone]=useState(false),[fail,setFail]=useState('');
  const t0=useRef(Date.now()),hp=useRef(''),set=(k,v)=>setF(p=>({...p,[k]:v})),fld=(k,l,req,props={})=><div className="fld"><label>{l}{!!req&&<i>*</i>}</label><input value={f[k]} onChange={e=>set(k,e.target.value)} aria-invalid={!!err[k]} {...props}/>{err[k]&&<small>{err[k]}</small>}</div>;
  async function go(ev){ev.preventDefault();setFail('');
    if(hp.current)return setDone(true);                               // honeypot: bots fill the hidden field
    const e=check(f);setErr(e);if(Object.keys(e).length)return;
    if(Date.now()-t0.current<4000)return setFail('Please take a moment to complete the form, then submit again.');
    const last=+localStorage.getItem('av_last_submit')||0;if(Date.now()-last<60000)return setFail('Please wait a minute before sending another response.');
    setBusy(true);
    try{const {date,time}=nowCol(),d={visitorName:f.visitorName.trim(),organization:f.organization.trim(),email:f.email.trim().toLowerCase(),contactNumber:f.contactNumber.trim(),country:f.country,
        selectedCompany:f.selectedCompany,feedbackCategory:f.feedbackCategory,starRating:f.starRating,feedbackMessage:f.feedbackMessage.trim(),submissionDate:date,submissionTime:time};
      const id=await fingerprint([d.email,d.selectedCompany,d.feedbackCategory,date].join('|'));  // same visitor+company+category+day = same ID = rejected
      await Promise.race([submit(d,id),new Promise((_,r)=>setTimeout(()=>r({code:'timeout'}),15000))]);
      localStorage.setItem('av_last_submit',Date.now());setDone(true)}
    catch(x){setFail(x.code==='permission-denied'?'We already have this feedback from you today, or it could not be accepted.':x.code==='timeout'||x.code==='unavailable'?'Connection problem. Please check your internet and tap Submit again.':'Something went wrong. Please try again.')}
    setBusy(false)}
  if(done)return <main className="wrap"><Header small/><section className="card ok"><svg viewBox="0 0 52 52" className="tick"><circle cx="26" cy="26" r="24"/><path d="M14 27l8 8 16-17"/></svg>
    <div className="burst">{Array.from({length:14},(_,i)=><span key={i} style={{'--a':i*25.7+'deg','--d':(i%3)*.08+'s'}}/>)}</div>
    <h2>THANK YOU FOR YOUR VALUABLE FEEDBACK!</h2><p>We sincerely appreciate your time and interest in Accolade Ventures. Your feedback helps us improve and serve you better.</p></section></main>;
  return <main className="wrap"><Header/><section className="card"><h1>YOUR FEEDBACK <b>MATTERS</b> TO US</h1><div className="orn">✦</div>
    <p className="lead">Thank you for visiting Accolade Ventures at Sri Lanka Expo 2027. We value your opinion and would appreciate your feedback to help us improve our products, services, and future business experiences.</p>
    <form onSubmit={go} noValidate>
      <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" onChange={e=>hp.current=e.target.value}/>
      {fld('visitorName','Full Name',1,{autoComplete:'name',maxLength:80})}{fld('organization','Company / Organization',0,{autoComplete:'organization',maxLength:120})}
      {fld('email','Email Address',1,{type:'email',autoComplete:'email',maxLength:120})}{fld('contactNumber','Contact Number',0,{type:'tel',autoComplete:'tel',maxLength:25})}
      <div className="fld"><label>Country<i>*</i></label><select value={f.country} onChange={e=>set('country',e.target.value)}>{COUNTRIES.map(c=><option key={c}>{c}</option>)}</select></div>
      <div className="fld"><label>Select Company<i>*</i></label><select value={f.selectedCompany} onChange={e=>set('selectedCompany',e.target.value)} aria-invalid={!!err.selectedCompany}><option value="">Choose a company…</option>{COMPANIES.map(c=><option key={c}>{c}</option>)}</select>{err.selectedCompany&&<small>{err.selectedCompany}</small>}</div>
      <div className="fld"><label>Feedback Category<i>*</i></label><select value={f.feedbackCategory} onChange={e=>set('feedbackCategory',e.target.value)} aria-invalid={!!err.feedbackCategory}><option value="">Choose a category…</option>{CATEGORIES.map(c=><option key={c}>{c}</option>)}</select>{err.feedbackCategory&&<small>{err.feedbackCategory}</small>}</div>
      <div className="fld c"><label>How would you rate your overall experience?<i>*</i></label><Stars v={f.starRating} on={n=>set('starRating',n)}/>{err.starRating&&<small>{err.starRating}</small>}</div>
      <div className="fld"><label>Feedback Message</label><textarea rows="5" maxLength="1000" value={f.feedbackMessage} onChange={e=>set('feedbackMessage',e.target.value)} placeholder="Please share your experience, comments, or suggestions..."/><em>{f.feedbackMessage.length}/1000</em></div>
      {fail&&<p className="fail" role="alert">{fail}</p>}
      <button className="btn" disabled={busy}>{busy?'SENDING…':'SUBMIT FEEDBACK'}</button></form></section>
    <footer>Accolade Ventures · Sri Lanka Expo 2027 · <a href="#admin">Staff</a></footer></main>}
