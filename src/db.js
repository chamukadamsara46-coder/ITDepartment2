import {initializeApp} from 'firebase/app';
import {getFirestore,collection,doc,setDoc,deleteDoc,onSnapshot,query,orderBy,serverTimestamp} from 'firebase/firestore';
import {getAuth,signInWithEmailAndPassword,signOut,onAuthStateChanged} from 'firebase/auth';
import {initializeAppCheck,ReCaptchaV3Provider} from 'firebase/app-check';
const e=import.meta.env;
export const live=!!e.VITE_FIREBASE_API_KEY;   // false = demo mode (data kept in this browser only)
let db,auth;
if(live){const app=initializeApp({apiKey:e.VITE_FIREBASE_API_KEY,authDomain:e.VITE_FIREBASE_AUTH_DOMAIN,projectId:e.VITE_FIREBASE_PROJECT_ID,appId:e.VITE_FIREBASE_APP_ID,messagingSenderId:e.VITE_FIREBASE_MESSAGING_SENDER_ID});
  if(e.VITE_APPCHECK_SITE_KEY)initializeAppCheck(app,{provider:new ReCaptchaV3Provider(e.VITE_APPCHECK_SITE_KEY),isTokenAutoRefreshEnabled:true});
  db=getFirestore(app);auth=getAuth(app)}
const LS='av_demo_feedback',ls=()=>JSON.parse(localStorage.getItem(LS)||'[]'),subs=new Set();
if(!live&&e.VITE_SEED_DEMO&&!ls().length){const N=['Nimal Perera','Aisha Khan','David Chen','Priya Nair','Tharindu Silva','Maria Gomez','Kasun Fernando','Omar Hassan','Sarah Miller','Ravi Kumar','Ayesha Rahman','John Smith'],C=['Accolade Engineering – Wire Harness Division','RP Polymers','Corefab Industries','FRP Technologies','Auto Foam','All Companies'],G=['Exhibition Experience','Products & Services','Customer Service','Business Opportunities','Product Quality','Staff Experience','General Feedback','Suggestions'],K=['Sri Lanka','India','China','UAE','Germany','Singapore'],M=['Excellent stall and very helpful team.','Great product quality, would like a catalogue.','Interested in a bulk order, please contact me.','Loved the display. Staff were friendly.','Good range, pricing details could be clearer.'];
  localStorage.setItem(LS,JSON.stringify(N.map((n,i)=>({feedbackId:'demo'+i,visitorName:n,organization:i%3?'Demo Co '+i:'',email:n.split(' ')[0].toLowerCase()+'@example.com',contactNumber:'',country:K[i%6],selectedCompany:C[i%6],feedbackCategory:G[i%8],starRating:[5,4,5,3,4,5,4,5,2,4,5,4][i],feedbackMessage:M[i%5],submissionDate:'2027-01-'+(14+i%4),submissionTime:'1'+(i%10)+':2'+(i%6)+':00',createdAt:Date.now()-i*3600000}))))}
export async function submit(d,id){
  if(live)return setDoc(doc(db,'feedback',id),{...d,feedbackId:id,createdAt:serverTimestamp()});
  const a=ls();if(a.some(x=>x.feedbackId===id))throw{code:'permission-denied'};
  a.push({...d,feedbackId:id,createdAt:Date.now()});localStorage.setItem(LS,JSON.stringify(a));subs.forEach(f=>f())}
export function watch(cb,err){
  if(live)return onSnapshot(query(collection(db,'feedback'),orderBy('createdAt','desc')),
    s=>cb(s.docs.map(x=>{const v=x.data();return{...v,createdAt:v.createdAt?.toMillis?.()||Date.now()}})),err);
  const f=()=>cb(ls().sort((a,b)=>b.createdAt-a.createdAt));subs.add(f);f();return()=>subs.delete(f)}
export async function remove(id){if(live)return deleteDoc(doc(db,'feedback',id));localStorage.setItem(LS,JSON.stringify(ls().filter(x=>x.feedbackId!==id)));subs.forEach(f=>f())}
export const login=(m,p)=>signInWithEmailAndPassword(auth,m,p);
export const logout=()=>live?signOut(auth):Promise.resolve();
export const watchAuth=cb=>live?onAuthStateChanged(auth,cb):(cb({email:'demo'}),()=>{});
