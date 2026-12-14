import {useEffect,useState} from 'react';import Feedback from './Feedback.jsx';import Admin from './Admin.jsx';import {live} from './db.js';
// Looping video background: 4K file on big/high-density screens, 1080p elsewhere; still image if the visitor prefers reduced motion
function Bg(){const rm=matchMedia('(prefers-reduced-motion: reduce)').matches,big=screen.width*(devicePixelRatio||1)>=2400;
  return <div className="bgv" aria-hidden="true">{rm?null:<video autoPlay muted loop playsInline preload="auto" poster="bg-poster.jpg" src={big?'bg-4k.mp4':'bg-1080.mp4'}/>}</div>}
export default function App(){
  const [h,setH]=useState(location.hash);useEffect(()=>{const f=()=>{setH(location.hash);scrollTo(0,0)};addEventListener('hashchange',f);return()=>removeEventListener('hashchange',f)},[]);
  return <div className="app"><Bg/><div className="bgs"/>{!live&&<div className="demo">DEMO MODE · Firebase not configured · data stays in this browser only</div>}
    {h.startsWith('#admin')?<Admin/>:<Feedback/>}</div>}
