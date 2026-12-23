/* ===================== LAUNCHING ===================== */
/* open mode: auto (3.1 default) | tab (a separate tab) | viewer (inside the launcher)
   Auto is the smart one. With "Open Auto in about:blank" on (the default) it
   keeps every launch inside an about:blank page this launcher controls, so the
   tab keeps the identity you chose — a cloak, or your own name and icon —
   for as long as the app runs. If this launcher is already running in
   about:blank, Auto reuses this page instead of opening another one. With
   the switch off, Auto behaves exactly like Separate tab. An explicitly saved
   Separate tab or In the launcher is never changed. */
const OPENMODES=[['auto','Auto'],['tab','Separate tab'],['viewer','In the launcher']];
function openMode(){const m=store.get('open','tab');return(m==='viewer'||m==='auto')?m:'tab'}
const autoBlankOn=()=>store.get('autoBlank',true)!==false;
function pushRecent(h){store.set('opens',store.get('opens',0)+1);store.set('rec',[h.key,...rec().filter(x=>x!==h.key)].slice(0,8))}

/* The identity a launched tab shows: the selected cloak when Cloak is on,
   otherwise the launcher's own (your tab name and icon). One source, used by
   the splash, the blank-tab wrapper, a page written into a tab and the guard
   that keeps an app from renaming its tab afterwards. */
function launchTitle(fallback){return cloakOn()?cloakSite().t:(fallback||tabTitle())}
/* 3.3.1: launched tabs are about:blank, where Chrome won't reliably fetch a
   web favicon (that was the grey globe). They get the embedded copy of the
   site's icon, or the drawn one, never a URL. See cloakTabIcon. */
function launchIcon(){return cloakOn()?cloakTabIcon(cloakSite()):tabIcon()}

/* A page we write into a blank tab has no base URL, so a site's own
   <link rel=icon href="/favicon.ico"> can never resolve and the tab would sit
   there with no icon at all. We stamp the launch identity on it. */
function stampIdentity(win,title){
  try{
    const d=win.document,hd=d.head||d.getElementsByTagName('head')[0];if(!hd)return;
    hd.querySelectorAll('link[rel~="icon"]').forEach(x=>x.remove());
    const l=d.createElement('link');l.rel='icon';l.href=launchIcon();hd.appendChild(l);
    if(title!==false)d.title=cloakOn()?cloakSite().t:(title||tabTitle());
  }catch(_){}
}
/* A page written straight into a tab is the app's own document, and plenty of
   apps set document.title or their own favicon while they run. With a cloak
   on, this tiny guard goes in at the top of that document and puts the chosen
   title and icon back whenever the app changes them. It watches <head> only
   (never the game's body), and it is self-contained, so it keeps working
   after the launcher tab is closed. */
function cloakGuard(){
  if(!cloakOn())return '';
  const s=cloakSite();
  return '(function(){try{var T='+JSON.stringify(s.t)+',I='+JSON.stringify(cloakTabIcon(s))+',b=0;'
   +'function f(){if(b)return;b=1;try{if(document.title!==T)document.title=T;var h=document.head;if(!h)return;'
   +'var L=document.querySelectorAll(\'link[rel~="icon"]\'),k=0;for(var i=0;i<L.length;i++){if(!k&&L[i].getAttribute("data-ck")==="1"){k=1;continue}L[i].parentNode.removeChild(L[i])}'
   +'if(!k){var l=document.createElement("link");l.rel="icon";l.href=I;l.setAttribute("data-ck","1");h.appendChild(l)}}catch(_){}b=0}'
   +'f();var o=function(){f();if(document.head&&window.MutationObserver)new MutationObserver(f).observe(document.head,{childList:true,subtree:true,characterData:true})};'
   +'if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",o);else o();setInterval(f,3000)}catch(_){}})();';
}
/* The page the new tab shows while the app is being prepared. It has to
   explain the wait on its own, because the launcher tab is no longer the one
   being looked at. The "still loading" line is a pure CSS delay — this page
   carries no script of its own. */
const SPLASH=n=>{
  const s=delaySecs();
  const wait=s>0
    ? 'Most apps take around '+s+' second'+(s===1?'':'s')+' to start. Please don’t close this tab.'
    : 'Getting it ready. Please don’t close this tab.';
  return '<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
 +'<title>'+esc(launchTitle())+'</title><link rel="icon" href="'+esc(launchIcon())+'">'
 +'<style>html,body{margin:0;height:100%}'
 +'body{display:flex;align-items:center;justify-content:center;flex-direction:column;gap:13px;padding:24px;text-align:center;box-sizing:border-box;'
 +'background:radial-gradient(900px 520px at 50% -10%,rgba(255,255,255,.05),transparent 62%),#0b0b10;'
 +'color:#999;font:500 13px Inter,system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased}'
 +'.r{width:30px;height:30px;border-radius:50%;border:3px solid #24242c;border-top-color:#e6e6ee;animation:s .7s linear infinite}'
 +'@keyframes s{to{transform:rotate(360deg)}}'
 +'b{font-size:15.5px;font-weight:600;letter-spacing:-.024em;color:#ededf2}'
 +'p{margin:0;max-width:36ch;line-height:1.6;color:#9a9aa6}'
 +'.bar{position:relative;width:min(300px,78vw);height:3px;border-radius:3px;background:#24242c;overflow:hidden}'
 +'.bar i{position:absolute;top:0;bottom:0;left:0;width:38%;border-radius:3px;background:linear-gradient(90deg,#8f8f9c,#e6e6ee);animation:w 1.25s cubic-bezier(.22,.78,.26,1) infinite}'
 +'@keyframes w{0%{transform:translateX(-110%)}100%{transform:translateX(330%)}}'
 +'.slow{font-size:12px;color:#5c5c66;max-width:34ch;opacity:0;animation:f .5s ease 6s forwards}'
 +'@keyframes f{to{opacity:1}}'
 +'@media(prefers-reduced-motion:reduce){.r,.bar i{animation:none}.slow{animation:none;opacity:1}}'
 +'#app{position:fixed;inset:0;width:100%;height:100%;border:0;background:#0b0b10;opacity:0;transition:opacity .35s ease}'
 +'#app.in{opacity:1}'
 /* the escape hatch for an embedded site that turns out to refuse framing:
    a link (no script) that appears a few seconds in and then gets out of the way */
 +'.ckh{position:fixed;left:50%;bottom:16px;z-index:3;transform:translateX(-50%);padding:9px 15px;border-radius:999px;'
 +'background:rgba(16,16,22,.92);border:1px solid rgba(255,255,255,.18);color:#e6e6ee;text-decoration:none;font:550 12.5px Inter,system-ui,sans-serif;'
 +'box-shadow:0 14px 40px -12px rgba(0,0,0,.8);opacity:0;visibility:hidden;animation:ck 16s ease 5s forwards}'
 +'@keyframes ck{0%{opacity:0;visibility:visible}5%{opacity:1;visibility:visible}90%{opacity:1;visibility:visible}100%{opacity:0;visibility:hidden}}'
 +'</style></head><body>'
 +'<div class="r"></div><b id="m">Preparing '+esc(n)+'…</b>'
 +'<p>'+wait+'</p><div class="bar"><i></i></div>'
 +'<p class="slow">Still loading? Some apps take a little longer. Please keep waiting.</p>'
 +'</body></html>';
};

/* opens a real blank tab; falls back to the top window when a frame can't open popups */
function openBlank(){
  let w=null;
  try{w=window.open('about:blank','_blank')}catch(_){}
  if(!w){try{w=window.top.open('about:blank','_blank')}catch(_){}}
  return w;
}
const IFR_ALLOW='fullscreen; clipboard-read; clipboard-write; autoplay; microphone; camera; geolocation; encrypted-media; picture-in-picture; display-capture; screen-wake-lock; gamepad';
/* Put the app into the blank tab as a frame: srcdoc for an app we fetched as
   text, src for a plain site. The tab itself stays about:blank, so its title
   and icon stay the launch identity the whole time the app runs. */
function tabFrame(win,h,o){
  const d=win.document,f=d.createElement('iframe');
  f.id='app';f.title=cloakOn()?cloakSite().t:h.name;
  f.setAttribute('allow',IFR_ALLOW);f.setAttribute('allowfullscreen','');
  let shown=false;const show=()=>{if(shown)return;shown=true;f.classList.add('in')};
  f.addEventListener('load',show);setTimeout(show,2500);   // no rAF: this tab is in the background
  if(o.srcdoc!=null)f.srcdoc=o.srcdoc;else f.src=o.src;
  d.body.appendChild(f);void f.offsetWidth;
  /* the splash was stamped at the click; the site's embedded icon may have
     arrived since, so put the newest one on the tab now the app is in */
  stampIdentity(win,false);
  if(o.src){
    const a=d.createElement('a');a.className='ckh';a.href=o.src;a.target='_self';a.rel='noreferrer';
    a.textContent='Nothing showing? Open it directly';d.body.appendChild(a);
  }
  return f;
}
/* Launch into a separate tab. Everything is explained: if the popup is blocked
   the user is told and offered a retry and an in-launcher fallback, and this
   tab is never closed or navigated anywhere.

   opt.embed  keep a plain site inside the about:blank page as a frame
              (Auto) instead of sending the tab to the site's own address
   opt.ready  wait for the launcher's boot to finish before loading anything.
              The window itself is still created first, synchronously, inside
              the click — that is what keeps it from being blocked as a popup. */
async function openInTab(h,opt){
  opt=opt||{};
  const direct=!needsText(h);
  const win=openBlank();                       // must happen straight from the click
  if(!win){popupBlocked(h);return null}
  try{win.document.open();win.document.write(SPLASH(h.name));win.document.close()}catch(_){}
  stampIdentity(win);
  armTrouble(h);
  cloakAfterLaunch();
  if(opt.ready&&!READY_DONE)await READY;
  if(direct){
    /* a site known to refuse framing can only ever work as the tab itself */
    /* 3.3.3: with a cloak on, Separate tab frames the site too, so the tab
       keeps the cloak's name and icon instead of becoming the app's own */
    if((opt.embed||cloakOn())&&!willRefuse(h)){
      await new Promise(r=>setTimeout(r,Math.min(loadDelay(),2500)));
      if(win.closed)return win;
      try{tabFrame(win,h,{src:h.url})}catch(_){try{win.location.replace(h.url)}catch(e){}}
      return win;
    }
    /* the delay gives the new tab a moment to settle before the site loads */
    const d=loadDelay();
    const goNow=()=>{try{if(!win.closed)win.location.replace(h.url)}catch(_){try{win.location.href=h.url}catch(e){}}};
    if(d>0)setTimeout(goNow,d);else goNow();
    return win;
  }
  let pg=h.repo?rlProgress(h.name):null;
  const content=appText(h,pg&&pg.fn).then(x=>{if(pg)pg.done();return x},e=>{if(pg)pg.done();throw e});
  content.catch(()=>{});
  await new Promise(r=>setTimeout(r,loadDelay()));
  try{
    const text=await content;
    if(win.closed)return win;
    rlWatch(h,tabFrame(win,h,{srcdoc:text}));
  }catch(e){
    try{
      win.document.body.innerHTML='<p style="max-width:34ch;text-align:center;line-height:1.6">Couldn’t load '
       +esc(h.name)+'.<br>Close this tab and try again from the launcher.'
       +'<br><small style="opacity:.55;font-size:12px;word-break:break-word">'+esc(String(e&&e.message||e).slice(0,220))+'</small></p>';
    }catch(_){}
    toast('Failed to load '+h.name,'err');
  }
  return win;
}
/* ---- Auto ----
   1 · already running in about:blank? Then this page is the destination: the
       app opens in the launcher's own viewer, and no second blank tab is made.
   2 · otherwise the about:blank tab is created synchronously, inside the
       click (a popup created after an await is blocked), and the app is only
       loaded into it once the launcher's boot has finished.
   3 · a second click on the same app while it is still starting is the same
       launch, not another tab. */
const autoLock={};
function autoOpen(h){
  if(!autoBlankOn()){openInTab(h,{ready:true});return}
  if(inBlank()){viewerOpen(h);return}
  const k=h.key||h.url,t=Date.now();
  if(autoLock[k]&&t-autoLock[k]<1600)return;
  autoLock[k]=t;
  openInTab(h,{embed:true,ready:true});
}
function launch(h){
  if(!h)return;
  if(h.main){mainFlow();return}
  if(!h.url){toast(h.name+' has no link yet.','err');return}
  pushRecent(h);
  const m=openMode();
  if(m==='viewer')viewerOpen(h);else if(m==='auto')autoOpen(h);else openInTab(h);
  if(at==='home')fillHomeDynamic();
}
/* the little ↗ on a card always means "a new tab", whatever the open mode is */
function launchExternal(h){
  if(!h)return;
  if(h.main){pushRecent(MAIN_ITEM);openMainInTab();if(at==='home')fillHomeDynamic();return}
  if(!h.url){toast(h.name+' has no link yet.','err');return}
  pushRecent(h);openTab(h);
  if(at==='home')fillHomeDynamic();
}
/* plain new tab, no delay, used by the card's ↗ and the viewer's "New tab" */
/* A plain new tab with no link back to this one. window.open(url,'_blank',
   'noopener') always returns null — that is what the spec says it must do —
   so a null from it can't tell a blocked popup from a successful one, and
   2.x showed "your browser blocked the new tab" after every successful open.
   Opening normally and cutting the opener afterwards gives the same isolation
   and a return value that actually means something. */
function openPlain(url){
  let w=null;
  try{w=window.open(url,'_blank')}catch(_){}
  if(w){try{w.opener=null}catch(_){}}
  return w;
}
function openTab(h){
  if(!needsText(h)){
    /* With a cloak on, a plain site goes into a cloaked about:blank frame so
       the new tab carries the cloak too — unless the site is known to refuse
       framing, in which case only the site's own tab can work. */
    if(cloakOn()&&!willRefuse(h)){
      const win=openBlank();
      if(!win){popupBlocked(h);return}
      try{win.document.open();win.document.write(SPLASH(h.name));win.document.close()}catch(_){}
      stampIdentity(win);
      try{tabFrame(win,h,{src:h.url})}catch(_){try{win.location.replace(h.url)}catch(e){}}
      cloakAfterLaunch();
      return;
    }
    if(!openPlain(h.url))popupBlocked(h);else cloakAfterLaunch();
    return;
  }
  const win=openBlank();
  if(!win){popupBlocked(h);return}
  try{win.document.open();win.document.write(SPLASH(h.name));win.document.close()}catch(_){}
  stampIdentity(win);
  cloakAfterLaunch();
  const pg=rlProgress(h.name);
  appText(h,pg.fn).then(text=>{
    pg.done();if(win.closed)return;
    if(h.repo&&h.repo.live){rlWatch(h,tabFrame(win,h,{srcdoc:text}));return}      // stays in a frame, so an update can be swapped in
    const g=cloakGuard();
    win.document.open();win.document.write(g?rlInject(text,g):text);win.document.close();stampIdentity(win,h.name);
  }).catch(()=>{pg.done();try{win.close()}catch(_){}toast('Failed to load '+h.name,'err')});
}
/* ---- popup blocked: say so plainly, offer a retry and a fallback ---- */
let pbFor=null;
function popupBlocked(h){
  pbFor=h||null;
  const bg=$('#pbBg');if(!bg)return;
  $('#pbName').textContent=h?h.name:'the launcher';
  $('#pbFall').hidden=!h||!!h.main;
  modalShow(bg);
  const r=$('#pbRetry');if(r)setTimeout(()=>{try{r.focus({preventScroll:true})}catch(_){}},40);
  toast('Popup blocked — allow popups for this site','err');
}
function closePopupBlocked(){modalHide($('#pbBg'))}
/* Dialogs fade and scale out instead of vanishing. The backdrop keeps .show
   (and so keeps blocking shortcuts) until the exit has finished, and opening
   it again mid-exit simply cancels the exit. With effects off it is instant. */
function modalShow(bg){
  if(!bg)return;
  clearTimeout(bg._mt);bg.classList.remove('closing');bg.classList.add('show');
}
function modalHide(bg){
  if(!bg||!bg.classList.contains('show'))return;
  clearTimeout(bg._mt);
  if(effects()==='off'){bg.classList.remove('show','closing');return}
  bg.classList.add('closing');
  bg._mt=setTimeout(()=>{bg.classList.remove('show','closing')},170);
}

/* ---- "Having trouble?" after a separate-tab launch ---- */
let pend=null,trEl=null,trT=0;
function armTrouble(h){if(store.get('trouble',true))pend={h,t:Date.now(),hid:false}}
function maybeTrouble(){
  if(!pend||!store.get('trouble',true))return;
  const age=Date.now()-pend.t;if(age<1500||!(pend.hid||age>4000))return;
  const h=pend.h;pend=null;showTrouble(h);
}
document.addEventListener('visibilitychange',()=>{if(!pend)return;if(document.hidden)pend.hid=true;else maybeTrouble()});
addEventListener('blur',()=>{if(pend)pend.hid=true});
addEventListener('focus',maybeTrouble);
function hideTrouble(){if(!trEl)return;const e=trEl;trEl=null;clearTimeout(trT);e.classList.remove('in');setTimeout(()=>e.remove(),350)}
function showTrouble(h){
  hideTrouble();
  const e=document.createElement('div');e.className='trouble';e.setAttribute('role','status');
  e.innerHTML='<span class="te">'+svgi('alert')+'</span>'
   +'<div class="tx"><b>Didn’t load?</b><small>If '+esc(h.name)+' didn’t open in the new tab, try it inside the launcher instead.</small></div>'
   +'<button class="btn pri sm" type="button" id="trIf">Open here</button>'
   +'<button class="tclose" type="button" id="trX" aria-label="Dismiss">'+svgi('x')+'</button>';
  document.body.appendChild(e);trEl=e;
  requestAnimationFrame(()=>requestAnimationFrame(()=>e.classList.add('in')));
  e.querySelector('#trX').onclick=hideTrouble;
  e.querySelector('#trIf').onclick=()=>{hideTrouble();if(h.main)launchMainFrame();else viewerOpen(h)};
  trT=setTimeout(hideTrouble,25000);
}

