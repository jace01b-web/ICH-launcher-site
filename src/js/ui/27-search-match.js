/* ===================== WHAT MATCHES A SEARCH =====================
   Every word you type has to match something. A word scores by where it was found: a whole word of the name, the start
   of one, the middle, a tag, the description. Small typos still count ("grany", "spngebob"), and so do initials
   ("tlh") and words people use for an app that aren't in its name (ALSO). Favorites and recent apps win ties. */
const TYPE={apps:'App',hubs:'Hub',links:'Link',proxies:'Proxy'};
const TYPE_IC={apps:'apps',hubs:'layers',links:'link',proxies:'globe'};
const ALSO={'YouTube Premium':'yt video videos music','Gemini (AI)':'ai chatbot chat gpt google bot','Browser PC':'windows computer vm reactos laptop','Sukis Chat Hub':'ich itsuki chat discord','Halcyon':'os desktop music','Sukis Multi Tools':'calculator reaction tools','The Long Hall [Multiplayer]':'horror boiled one scary','Race Survival: Arena King (Modded)':'car cars racing','1v1.ARENA':'lol shooter fortnite','CPS Test':'clicker clicks','Cineby':'movies movie shows','Ghost Hub Cinema':'movies movie shows',"54's Hoops":'basketball nba'};
const sNorm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g,'');
const sWords=s=>sNorm(s).split(/[^a-z0-9]+/).filter(Boolean);
/* how many letters differ, counting two swapped letters as one; gives up past max */
function sDist(a,b,max){
  if(Math.abs(a.length-b.length)>max)return 9;
  let p2=null,p=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){
    const c=[i];let lo=i;
    for(let j=1;j<=b.length;j++){
      let v=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));
      if(p2&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])v=Math.min(v,p2[j-2]+1);
      c[j]=v;if(v<lo)lo=v;
    }
    if(lo>max)return 9;p2=p;p=c;
  }
  return p[b.length];
}
const sIndex=new Map();
function sInfo(h){
  let x=sIndex.get(h);if(x)return x;
  const n=sWords(h.name);
  x={n,flat:n.join(''),ini:n.map(w=>w[0]).join(''),tags:sWords((h.group||'')+' '+(h.tags||[]).join(' ')+' '+(ALSO[h.name]||'')+' '+(h.kw||'')+' '+(TYPE[h.sec]||'')),desc:sWords(h.desc)};
  sIndex.set(h,x);return x;
}
function sScore(h,q){
  const x=sInfo(h),w=sWords(q),flat=w.join('');if(!flat)return 0;
  if(x.flat===flat)return 200;
  let whole=x.flat.startsWith(flat)?130:flat.length>2&&x.flat.includes(flat)?80:flat.length>1&&x.ini.startsWith(flat)?95:0,sum=0;
  for(const t of w){
    let b=0;
    for(const n of x.n){
      if(n===t)b=Math.max(b,100);else if(n.startsWith(t))b=Math.max(b,86-Math.min(14,n.length-t.length));else if(t.length>2&&n.includes(t))b=Math.max(b,58);
    }
    if(b<50&&x.tags.some(n=>n.startsWith(t)))b=48;
    if(!b&&t.length>2&&x.desc.some(n=>n.startsWith(t)))b=24;
    if(!b&&t.length>3){const m=t.length>6?2:1;for(const n of x.n){const d=Math.min(sDist(t,n,m),n.length>t.length?sDist(t,n.slice(0,t.length),m):9);if(d<=m)b=Math.max(b,46-d*10)}}
    if(!b){sum=0;break}
    sum+=b;
  }
  return Math.max(whole,sum/w.length);
}
function sRank(list,q){
  const f=new Set(fav()),r=rec();
  return list.map((h,i)=>{const s=sScore(h,q);return[s&&s+(f.has(h.key)?6:0)+(r.includes(h.key)?4:0),i,h]}).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]||a[1]-b[1]);
}
function searchMatch(q){return sRank(ALL,q).map(x=>x[2])}
/* the letters you typed, marked in the name */
function hlName(name,q){
  const w=sWords(q).sort((a,b)=>b.length-a.length);if(!w.length)return esc(name);
  return String(name).split(/([^A-Za-z0-9]+)/).map(p=>{const l=p.toLowerCase(),t=w.find(x=>l.startsWith(x));return t?'<mark>'+esc(p.slice(0,t.length))+'</mark>'+esc(p.slice(t.length)):esc(p)}).join('');
}
