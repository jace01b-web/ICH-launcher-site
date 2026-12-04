/* ======== js_searchmatch.js ======== */
/* Ranking: the whole query against the name first (exact, starts with, a word
   that starts with it, anywhere), then every word of a multi-word query has to
   turn up somewhere — name, group, tags, description or the type itself, so
   "proxy" or "granny horror" both do what you would expect. Ties keep the
   catalogue's own order. */
const TYPE={apps:'App',hubs:'Hub',links:'Link',proxies:'Proxy'};
const TYPE_IC={apps:'games',hubs:'layers',links:'link',proxies:'globe'};
function searchMatch(q){
  q=String(q||'').trim().toLowerCase();if(!q)return[];
  const words=q.split(/\s+/).filter(Boolean);
  const sc=h=>{
    const n=h.name.toLowerCase();
    if(n===q)return 0;
    if(n.startsWith(q))return 1;
    if(n.split(/[^a-z0-9]+/).some(w=>w&&w.startsWith(q)))return 2;
    if(n.includes(q))return 3;
    const hay=[n,(h.group||''),(h.tags||[]).join(' '),(h.desc||''),TYPE[h.sec]||'',h.sec].join(' ').toLowerCase();
    if(words.every(w=>hay.includes(w)))return words.every(w=>n.includes(w))?4:((h.group||'')+' '+(h.tags||[]).join(' ')).toLowerCase().includes(words[0])?5:6;
    return 9;
  };
  return ALL.map((h,i)=>[sc(h),i,h]).filter(x=>x[0]<9).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x[2]);
}
/* the matched part of a name, emphasised */
function hlName(name,q){
  const s=String(name),i=s.toLowerCase().indexOf(String(q||'').trim().toLowerCase());
  if(!q||i<0)return esc(s);
  const L=q.trim().length;
  return esc(s.slice(0,i))+'<mark>'+esc(s.slice(i,i+L))+'</mark>'+esc(s.slice(i+L));
}

