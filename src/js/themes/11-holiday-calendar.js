/* ======== js_holidays.js ======== */
/* ===================== HOLIDAYS =====================
   Each returns the days it would LIKE: {s:start, e:end(inclusive), p:the day itself}. Movable holidays are
   worked out for any year. schedule() below then hands out the days so that no two holidays ever share one. */
const D=(y,m,d)=>new Date(y,m,d);
const addD=(d,n)=>D(d.getFullYear(),d.getMonth(),d.getDate()+n);
const nthDow=(y,m,dow,n)=>D(y,m,1+((dow-D(y,m,1).getDay()+7)%7)+(n-1)*7);
const lastDow=(y,m,dow)=>{const l=D(y,m+1,0);return addD(l,-((l.getDay()-dow+7)%7))};
const easter=y=>{const a=y%19,b=y/100|0,c=y%100,d=b>>2,e=b%4,f=(b+8)/25|0,g=(b-f+1)/3|0,h=(19*a+b-d-g+15)%30,i=c>>2,k=c%4,l=(32+2*e+2*i-h-k)%7,m=(a+11*h+22*l)/451|0,t=h+l-7*m+114;return D(y,(t/31|0)-1,t%31+1)};
const HOL={
  newyear:y=>({s:D(y,11,27),e:D(y+1,0,3),p:D(y+1,0,1)}),
  valentine:y=>({s:D(y,1,7),e:D(y,1,14),p:D(y,1,14)}),
  stpat:y=>({s:D(y,2,10),e:D(y,2,17),p:D(y,2,17)}),
  easter:y=>{const e=easter(y);return{s:addD(e,-6),e,p:e}},
  earth:y=>({s:D(y,3,18),e:D(y,3,22),p:D(y,3,22)}),
  mothers:y=>{const p=nthDow(y,4,0,2);return{s:addD(p,-6),e:p,p}},
  fathers:y=>{const p=nthDow(y,5,0,3);return{s:addD(p,-6),e:p,p}},
  juneteenth:y=>({s:D(y,5,17),e:D(y,5,19),p:D(y,5,19)}),
  pride:y=>({s:D(y,5,1),e:D(y,5,30),p:D(y,5,28)}),
  july4:y=>({s:D(y,6,1),e:D(y,6,5),p:D(y,6,4)}),
  labor:y=>{const p=nthDow(y,8,1,1);return{s:addD(p,-3),e:p,p}},
  halloween:y=>({s:D(y,9,1),e:D(y,9,31),p:D(y,9,31)}),
  veterans:y=>({s:D(y,10,9),e:D(y,10,11),p:D(y,10,11)}),
  thanks:y=>{const p=nthDow(y,10,4,4);return{s:D(y,10,20),e:p,p}},
  xmas:y=>({s:D(y,11,1),e:D(y,11,26),p:D(y,11,25)})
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
/* ---- who gets which day ----
   Every day belongs to ONE holiday at most, and the picker, the automatic theme and the "until" date all read
   this same list, so the dates shown never overlap.
     1. each holiday's own day is set aside first (if two land on the same day, the shorter one keeps it);
     2. then the shorter holidays take the days around theirs, stopping where another holiday begins;
     3. Pride is all of June, so it goes last and takes whatever is left of the month, in more than one piece. */
const schedCache={};
function schedule(y){
  if(schedCache[y])return schedCache[y];
  const all=[...instances(y-1),...instances(y),...instances(y+1)].map((h,i)=>({...h,i,len:Math.round((h.e-h.s)/864e5)}));
  all.sort((a,b)=>(a.k==='pride')-(b.k==='pride')||a.len-b.len||a.s-b.s);
  const own={},out=[],free=(d,h)=>own[+d]===undefined||own[+d]===h.i;
  all.forEach(h=>{if(h.k!=='pride'&&own[+h.p]===undefined)own[+h.p]=h.i});
  all.forEach(h=>{
    const runs=[];let r=null;
    for(let d=h.s;d<=h.e;d=addD(d,1)){if(free(d,h)){if(r)r.e=d;else runs.push(r={s:d,e:d})}else r=null}
    if(!runs.length)return;
    const far=x=>h.p>=x.s&&h.p<=x.e?0:Math.min(Math.abs(x.s-h.p),Math.abs(x.e-h.p));
    const keep=h.k==='pride'?runs:[runs.sort((a,b)=>far(a)-far(b))[0]];
    keep.forEach(x=>{for(let d=x.s;d<=x.e;d=addD(d,1))own[+d]=h.i;out.push({k:h.k,s:x.s,e:x.e,p:h.p})});
  });
  return schedCache[y]=out.sort((a,b)=>a.s-b.s);
}
function autoTheme(d=now()){
  d=dayOf(d);const h=schedule(d.getFullYear()).find(h=>d>=h.s&&d<=h.e);
  return h?h.k:'';
}
function nextHoliday(d=now()){
  d=dayOf(d);const y=d.getFullYear();let best=null;
  [...instances(y),...instances(y+1)].forEach(h=>{const n=Math.round((h.p-d)/864e5);if(n>=0&&(!best||n<best.days))best={k:h.k,days:n,p:h.p}});
  return best;
}
/* the current / next occurrence of a holiday, for the date labels in the picker */
function nearest(k,d=now()){
  d=dayOf(d);const y=d.getFullYear();
  const l=schedule(y).filter(h=>h.k===k&&h.e>=d);
  return l[0]||null;
}
const fm=(d,o)=>d.toLocaleDateString([],o);
function rangeText(h){
  if(+h.s===+h.e)return fm(h.s,{month:'short',day:'numeric'});
  const same=h.s.getMonth()===h.e.getMonth();
  return fm(h.s,{month:'short',day:'numeric'})+' – '+(same?h.e.getDate():fm(h.e,{month:'short',day:'numeric'}));
}
function rangeLabel(k){
  const h=nearest(k);if(!h)return'';
  /* one holiday in several pieces (Pride): "Jun 1 – 16, 21 – 30" */
  return schedule(h.p.getFullYear()).filter(x=>x.k===k&&+x.p===+h.p&&x.e>=h.s).map((x,i)=>{const t=rangeText(x);return i?t.replace(/^\D+/,''):t}).join(', ');
}

