/* ======== js_helpers.js ======== */
/* ===================== helpers ===================== */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const ROOT=document.documentElement;
const Q=new URLSearchParams(location.search);
/* storage never throws (about:blank, content:// and private tabs can block it) */
const mem={};
/* is localStorage actually usable here? (blocked in some private tabs and about:blank contexts) */
const storeOK=(()=>{let ok=null;return()=>{if(ok!==null)return ok;try{const k='ichl.__t';localStorage.setItem(k,'1');localStorage.removeItem(k);ok=true}catch(_){ok=false}return ok}})();
const store={
  get(k,d){try{const v=localStorage.getItem('ichl.'+k);if(v!==null)return JSON.parse(v)}catch(_){}return k in mem?mem[k]:d},
  set(k,v){mem[k]=v;try{localStorage.setItem('ichl.'+k,JSON.stringify(v))}catch(_){}}
};
/* Was this browser already using the launcher before this page load? Worked out
   before any migration below writes a key, so a genuinely new install can be
   told apart from an existing one (the first-run tour only greets new ones). */
const HAD_DATA=(function(){
  try{
    for(let i=0;i<localStorage.length;i++){
      const k=localStorage.key(i)||'';
      if(k.indexOf('ichl.onboarding.')===0)continue;
      if(k.indexOf('ichl.')===0||k==='ich.launcherCache'||k==='ich.hwTheme')return true;
    }
  }catch(_){}
  return false;
})();
if(store.get('nick',null)==='Guess')store.set('nick','Guest');   /* fix old default typo */
/* ?date=YYYY-MM-DD lets you preview what any day looks like (handy for testing holidays) */
/* ---- the date override ----
   The launcher has always been able to pretend it is another day, so the
   seasonal themes can be seen out of season: ?date=YYYY-MM-DD in the address
   bar. That was the only way in, which made it invisible. The same override
   now also lives in a value the clock in the corner can set, and the URL
   still wins on load so old links keep working. Everything that asks what
   time it is — the dashboard tiles, the auto themes, Quick Pause, the
   desktop taskbar — goes through now(), so one setting moves all of them.  */
let dateOv=(Q.get('date')||store.get('dateOv','')||'').trim();
const now=()=>{
  const p=dateOv.split('-').map(Number),n=new Date();
  return p.length===3&&p[0]?new Date(p[0],p[1]-1,p[2],n.getHours(),n.getMinutes(),n.getSeconds()):n;
};
const dateOvOn=()=>/^\d{4}-\d{2}-\d{2}$/.test(dateOv);
/* 3.1: resolves once the boot sequence has completely finished — first paint,
   fonts, the boot screen gone. Anything that must not start while the
   launcher is still initialising (the Auto launch) awaits this rather than a
   guessed timeout. It is a plain promise, so awaiting it after boot costs a
   microtask and nothing else. */
let READY_DONE=false,readyRes=null;
const READY=new Promise(r=>{readyRes=()=>{if(!READY_DONE){READY_DONE=true;r()}}});
let _t;const toasts=$('#toasts');
function toast(msg,type){
  const t=document.createElement('div');t.className='toast '+(type||'ok');t.innerHTML='<i></i>'+esc(msg);
  toasts.appendChild(t);setTimeout(()=>t.remove(),3300);return t;
}

