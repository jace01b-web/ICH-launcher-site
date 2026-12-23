/* ======== js_fetchapp.js ======== */
/* Itsuki's Chat Hub is a multi-file site. Its index.html (v1.24.0+, launch.html is gone) is a small page that works in a frame
   too: it downloads the site's files itself, checks every one, and keeps them on this device. The newest index.html is
   used every launch:
     1. raw.githubusercontent.com by branch (fresh within ~5 minutes; not counted against the GitHub API)
     2. the latest commit id (GitHub API, or jsDelivr's resolver when the API's 60-an-hour limit is hit),
        then jsDelivr pinned to that commit - never stale
     3. jsDelivr / Statically by branch (may lag behind a push)
     4. the last copy that loaded fine, saved in this browser (works through outages)
   A copy only counts if it is the whole page (ends in </html> and carries the build stamp). */
const ICH_DB=(()=>{let p=null;const open=()=>p||(p=new Promise((res,rej)=>{try{const r=indexedDB.open('ich-launcher',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}catch(e){rej(e)}}));
  const tx=(m,fn)=>open().then(d=>new Promise((res,rej)=>{const t=d.transaction('kv',m),q=fn(t.objectStore('kv'));t.oncomplete=()=>res(q&&q.result);t.onerror=()=>rej(t.error)}));
  return {get:k=>tx('readonly',s=>s.get(k)).catch(()=>null),set:(k,v)=>tx('readwrite',s=>s.put(v,k)).catch(()=>null)}})();
const ichBuildOf=t=>((/<meta name="ich-build" content="([^"]+)"/.exec(t||'')||[])[1]||'');
const ichWhole=t=>!!t&&t.length>5000&&/<\/html>\s*$/i.test(t.trim())&&!!ichBuildOf(t);
let ichShaMemo=null;
async function ichLatestSha(){const R=MAIN_APP.repo;if(ichShaMemo&&Date.now()-ichShaMemo.at<180e3)return ichShaMemo.sha;let sha=null;
  try{const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),8000);const r=await fetch('https://api.github.com/repos/'+R.o+'/'+R.r+'/commits/'+R.b,{headers:{Accept:'application/vnd.github.sha'},cache:'no-store',signal:ctl.signal});clearTimeout(to);
    if(r.ok){const t=(await r.text()).trim();if(/^[0-9a-f]{40}$/.test(t))sha=t}}catch(_){}
  if(!sha)try{const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),8000);const r=await fetch('https://data.jsdelivr.com/v1/packages/gh/'+R.o+'/'+R.r+'/resolved?specifier='+R.b,{cache:'no-store',signal:ctl.signal});clearTimeout(to);
    if(r.ok){const j=await r.json();if(j&&/^[0-9a-f]{40}$/.test(j.version||''))sha=j.version}}catch(_){}
  if(sha)ichShaMemo={sha,at:Date.now()};return sha}
let ichFromCache=false;
async function fetchApp(){
  const R=MAIN_APP.repo,B=R.o+'/'+R.r,f=R.file,v=()=>'?v='+Date.now().toString(36);
  const tries=[
    ()=>'https://raw.githubusercontent.com/'+B+'/'+R.b+'/'+f+v(),
    ()=>'https://raw.githubusercontent.com/'+B+'/refs/heads/'+R.b+'/'+f+v(),
    async()=>{const s=await ichLatestSha();if(!s)throw new Error('no commit id');return 'https://cdn.jsdelivr.net/gh/'+B+'@'+s+'/'+f},
    async()=>{const s=await ichLatestSha();if(!s)throw new Error('no commit id');return 'https://raw.githubusercontent.com/'+B+'/'+s+'/'+f},
    ()=>'https://cdn.jsdelivr.net/gh/'+B+'@'+R.b+'/'+f,
    ()=>'https://fastly.jsdelivr.net/gh/'+B+'@'+R.b+'/'+f,
    ()=>'https://cdn.statically.io/gh/'+B+'/'+R.b+'/'+f+v()];
  let last;ichFromCache=false;
  for(const mk of tries){
    const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),25000);
    try{const u=await mk();const r=await fetch(u,{cache:'no-store',signal:ctl.signal});if(!r.ok)throw new Error('HTTP '+r.status);
      const t=await r.text();clearTimeout(to);if(!ichWhole(t))throw new Error('Not the whole page');
      ICH_DB.set('launch',{t,at:Date.now(),build:ichBuildOf(t)});return t}
    catch(e){clearTimeout(to);last=e}
  }
  const c=await ICH_DB.get('launch');
  if(c&&ichWhole(c.t)){ichFromCache=true;try{toast('Couldn’t reach GitHub, opening your saved copy of '+MAIN_APP.name+'.','err')}catch(_){}return c.t}
  throw last||new Error('unreachable');
}
/* the hub asks for its newest build ({type:'ich:update'}) when one is released: load it into the same frame */
function ichUpdates(f,host,onText){
  const on=async e=>{if(!f.isConnected){try{host.removeEventListener('message',on)}catch(_){}return}
    if(!f.contentWindow||e.source!==f.contentWindow||!e.data||e.data.type!=='ich:update')return;
    try{f.contentWindow.postMessage({type:'ich:update-ok'},'*')}catch(_){}
    try{const t=await fetchApp();if(onText)onText(t);f.srcdoc=t}catch(_){try{toast('Couldn’t download the update.','err')}catch(__){}}};
  try{host.addEventListener('message',on)}catch(_){}
}

