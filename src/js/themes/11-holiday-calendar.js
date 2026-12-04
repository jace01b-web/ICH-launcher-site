/* ======== js_holidays.js ======== */
/* ===================== HOLIDAYS =====================
   Each returns {s:start, e:end(inclusive), p:peak day}. The auto theme uses whichever holiday you are inside
   (the peak day always wins, otherwise the shortest window). Movable holidays are worked out for any year. */
const D=(y,m,d)=>new Date(y,m,d);
const addD=(d,n)=>D(d.getFullYear(),d.getMonth(),d.getDate()+n);
const nthDow=(y,m,dow,n)=>D(y,m,1+((dow-D(y,m,1).getDay()+7)%7)+(n-1)*7);
const lastDow=(y,m,dow)=>{const l=D(y,m+1,0);return addD(l,-((l.getDay()-dow+7)%7))};
const easter=y=>{const a=y%19,b=y/100|0,c=y%100,d=b>>2,e=b%4,f=(b+8)/25|0,g=(b-f+1)/3|0,h=(19*a+b-d-g+15)%30,i=c>>2,k=c%4,l=(32+2*e+2*i-h-k)%7,m=(a+11*h+22*l)/451|0,t=h+l-7*m+114;return D(y,(t/31|0)-1,t%31+1)};
const LUNAR={2024:[1,10],2025:[0,29],2026:[1,17],2027:[1,6],2028:[0,26],2029:[1,13],2030:[1,3],2031:[0,23],2032:[1,11],2033:[0,31],2034:[1,19],2035:[1,8],2036:[0,28],2037:[1,15],2038:[1,4],2039:[0,24],2040:[1,12]};
/* Hanukkah and Eid come from the browser's built-in Hebrew / Islamic calendars */
const calCache={};
function calFind(cal,test,y,from,days){
  const key=cal+y+from;if(key in calCache)return calCache[key];
  let out=null;
  try{
    const F=new Intl.DateTimeFormat('en-u-ca-'+cal+'-nu-latn',{month:'long',day:'numeric'});
    for(let i=0;i<days;i++){const dt=D(y,0,from+i),p={};F.formatToParts(dt).forEach(x=>p[x.type]=x.value);if(test(p)){out=dt;break}}
  }catch(_){}
  return calCache[key]=out;
}
const HOL={
  newyear:y=>({s:D(y,11,27),e:D(y+1,0,3),p:D(y+1,0,1)}),
  lunar:y=>{const l=LUNAR[y];if(!l)return null;const p=D(y,l[0],l[1]);return{s:addD(p,-3),e:addD(p,7),p}},
  valentine:y=>({s:D(y,1,7),e:D(y,1,14),p:D(y,1,14)}),
  stpat:y=>({s:D(y,2,10),e:D(y,2,17),p:D(y,2,17)}),
  easter:y=>{const e=easter(y);return{s:addD(e,-6),e,p:e}},
  earth:y=>({s:D(y,3,18),e:D(y,3,22),p:D(y,3,22)}),
  cinco:y=>({s:D(y,4,2),e:D(y,4,5),p:D(y,4,5)}),
  mothers:y=>{const p=nthDow(y,4,0,2);return{s:addD(p,-6),e:p,p}},
  fathers:y=>{const p=nthDow(y,5,0,3);return{s:addD(p,-6),e:p,p}},
  juneteenth:y=>({s:D(y,5,17),e:D(y,5,19),p:D(y,5,19)}),
  pride:y=>({s:D(y,5,1),e:D(y,5,30),p:D(y,5,28)}),
  july4:y=>({s:D(y,5,28),e:D(y,6,5),p:D(y,6,4)}),
  labor:y=>{const p=nthDow(y,8,1,1);return{s:addD(p,-3),e:p,p}},
  halloween:y=>({s:D(y,9,1),e:D(y,9,31),p:D(y,9,31)}),
  veterans:y=>({s:D(y,10,9),e:D(y,10,11),p:D(y,10,11)}),
  thanks:y=>{const p=nthDow(y,10,4,4);return{s:D(y,10,20),e:p,p}},
  hanukkah:y=>{const k=calFind('hebrew',p=>/Kislev/i.test(p.month)&&+p.day===25,y,300,100);return k?{s:addD(k,-1),e:addD(k,7),p:k}:null},
  xmas:y=>({s:D(y,11,1),e:D(y,11,26),p:D(y,11,25)}),
  eid:y=>{const a=calFind('islamic-umalqura',p=>/Shaww/i.test(p.month)&&+p.day===1,y,0,380),b=calFind('islamic-umalqura',p=>/Hijjah/i.test(p.month)&&+p.day===10,y,0,380);return[a&&{s:addD(a,-1),e:addD(a,2),p:a},b&&{s:addD(b,-1),e:addD(b,2),p:b}]}
};
const dayOf=x=>D(x.getFullYear(),x.getMonth(),x.getDate());
function instances(y){
  const out=[];
  Object.keys(HOL).forEach(k=>{
    let r;try{r=HOL[k](y)}catch(_){r=null}
    (Array.isArray(r)?r:[r]).forEach(v=>{if(v)out.push({k,s:dayOf(v.s),e:dayOf(v.e),p:dayOf(v.p)})});
  });
  return out;
}
const span=h=>h.e-h.s;
function autoTheme(d=now()){
  d=dayOf(d);const y=d.getFullYear(),all=[...instances(y-1),...instances(y),...instances(y+1)];
  const inside=all.filter(h=>d>=h.s&&d<=h.e);
  if(!inside.length)return 'default';
  const peak=inside.filter(h=>+h.p===+d).sort((a,b)=>span(a)-span(b));
  return(peak[0]||inside.sort((a,b)=>span(a)-span(b))[0]).k;
}
function nextHoliday(d=now()){
  d=dayOf(d);const y=d.getFullYear();let best=null;
  [...instances(y),...instances(y+1)].forEach(h=>{const n=Math.round((h.p-d)/864e5);if(n>=0&&(!best||n<best.days))best={k:h.k,days:n,p:h.p}});
  return best;
}
/* the current / next occurrence of a holiday, for the date labels in the picker */
function nearest(k,d=now()){
  d=dayOf(d);const y=d.getFullYear();
  const l=[...instances(y-1),...instances(y),...instances(y+1)].filter(h=>h.k===k&&h.e>=d).sort((a,b)=>a.s-b.s);
  return l[0]||null;
}
const fm=(d,o)=>d.toLocaleDateString([],o);
function rangeLabel(k){
  const h=nearest(k);if(!h)return'';
  if(+h.s===+h.e)return fm(h.s,{month:'short',day:'numeric'});
  const same=h.s.getMonth()===h.e.getMonth();
  return fm(h.s,{month:'short',day:'numeric'})+' – '+(same?h.e.getDate():fm(h.e,{month:'short',day:'numeric'}));
}

