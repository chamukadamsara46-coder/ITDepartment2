export const COMPANIES=['Accolade Engineering – Wire Harness Division','RP Polymers','Corefab Industries','FRP Technologies','Auto Foam','All Companies'];
export const CATEGORIES=['Exhibition Experience','Products & Services','Customer Service','Business Opportunities','Product Quality','Staff Experience','General Feedback','Suggestions'];
const skip=new Set(['AC','CP','DG','EA','EU','EZ','IC','TA','UN','XA','XB','QO','ZZ']);
export const COUNTRIES=(()=>{const dn=new Intl.DisplayNames(['en'],{type:'region'}),o=[];
for(let a=65;a<=90;a++)for(let b=65;b<=90;b++){const c=String.fromCharCode(a,b);if(skip.has(c))continue;try{const n=dn.of(c);if(n&&n!==c)o.push(n)}catch{}}
return ['Sri Lanka',...[...new Set(o)].filter(n=>n!=='Sri Lanka').sort((x,y)=>x.localeCompare(y))]})();
export const nowCol=()=>{const [d,t]=new Date().toLocaleString('sv-SE',{timeZone:'Asia/Colombo'}).split(' ');return {date:d,time:t}};
