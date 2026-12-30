/* ===================== LAUNCHING ===================== */
/* Everything opens in its own about:blank tab, with the app in a frame that fills it, so the tab keeps the identity you
   chose (a cloak, or your own name and icon) the whole time. The only exceptions are sites that refuse to be shown
   inside another page (willRefuse): those can only work as the tab itself. */
function pushRecent(h){const ra=store.get('recAt',{})||{};ra[h.key]=Date.now();store.set('recAt',ra);store.set('opens',store.get('opens',0)+1);store.set('rec',[h.key,...rec().filter(x=>x!==h.key)].slice(0,8))}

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
 +'#rt{margin-top:4px;padding:10px 20px;border:0;border-radius:11px;background:#ededf2;color:#0b0b10;font:650 13.5px Inter,system-ui,sans-serif;cursor:pointer}#rt[hidden]{display:none}#rt:hover{background:#fff}'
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
 +'<p id="w">'+wait+'</p><div class="bar"><i></i></div>'
 +'<p class="slow">Still loading? Some apps take a little longer. Please keep waiting.</p>'
 +'<button id="rt" type="button" hidden>Try again</button>'
 +'</body></html>';
};

/* opens a real blank tab; falls back to the top window when a frame can't open popups */
function openBlank(){
  let w=null;
  try{w=window.open('about:blank','_blank')}catch(_){}
  if(!w){try{w=window.top.open('about:blank','_blank')}catch(_){}}
  return w;
}
/* Closing, refreshing or leaving this tab asks first. For the about:blank tabs: the launcher's own, and every app's.
   The function is made inside that tab, so it keeps asking after the launcher is closed, and adding it twice does nothing.
   Browsers write the question themselves, and only ask once something in the tab has been clicked or typed in; a click
   inside the app counts. */
function askClose(w){
  try{w.eval('window.__ichAsk=window.__ichAsk||function(e){if(window.__ichOk)return;e.preventDefault();e.returnValue="1";return "1"};addEventListener("beforeunload",window.__ichAsk)')}catch(_){}
}
/* the launcher itself is about to close or move this tab: don't ask */
function noAsk(w){try{w.__ichOk=true}catch(_){}}
function shutTab(w){noAsk(w);try{w.close()}catch(_){}}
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
  askClose(win);
  /* the splash was stamped at the click; the site's embedded icon may have
     arrived since, so put the newest one on the tab now the app is in */
  stampIdentity(win,false);
  if(o.src){
    const a=d.createElement('a');a.className='ckh';a.href=o.src;a.target='_self';a.rel='noreferrer';
    a.setAttribute('onclick','if(!event.ctrlKey&&!event.metaKey&&!event.shiftKey)window.__ichOk=true');
    a.textContent='Nothing showing? Open it directly';d.body.appendChild(a);
  }
  return f;
}
/* Launch into a separate tab. Everything is explained: if the popup is blocked
   the user is told and offered a retry and an in-launcher fallback, and this
   tab is never closed or navigated anywhere.

   opt.ready  wait for the launcher's boot to finish before loading anything.
              The window itself is still created first, synchronously, inside
              the click — that is what keeps it from being blocked as a popup. */
/* The starting screen, put in without touching the tab's address, so it stays about:blank while the app runs */
function splashInto(win,name){
  const d=win.document;
  if(d.readyState!=='complete'){d.open();d.write(SPLASH(name));d.close();return}      /* Firefox is still setting the empty page up */
  d.replaceChild(d.importNode(new DOMParser().parseFromString(SPLASH(name),'text/html').documentElement,true),d.documentElement);
}
/* Loads an app into its tab, and keeps the starting screen honest while it does: how far along it is, a Try again
   button when nothing has arrived for a while or it failed, and a note when the launcher (which does the downloading) is
   gone. get(progress) downloads, put(text) shows it. The first try to come back wins. */
const STALL=12000;
function loadInto(win,name,get,put){
  const el=i=>{try{return win.document.getElementById(i)}catch(_){return null}};
  const say=(m,w,btn,moving)=>{
    if(el('m'))el('m').textContent=m;if(el('w'))el('w').textContent=w;if(el('rt'))el('rt').hidden=!btn;
    try{win.document.querySelectorAll('.r,.bar').forEach(x=>x.style.display=moving?'':'none');win.document.querySelectorAll('.slow').forEach(x=>x.style.display=btn?'none':'')}catch(_){}
  };
  const usual=el('w')?el('w').textContent:'';
  window.__ichLive=1;
  /* runs in that tab, so it still works when the launcher doesn't */
  try{win.eval('(function(){var t=setInterval(function(){if(document.getElementById("app")){clearInterval(t);return}var up=false;try{up=!!(opener&&!opener.closed&&opener.__ichLive)}catch(_){}if(up)return;clearInterval(t);'
    +'var g=function(i){return document.getElementById(i)};if(!g("m"))return;window.__ichOk=true;g("m").textContent="The launcher was closed";g("w").textContent="It was still loading this app. Close this tab, open the launcher again and start it from there.";g("rt").hidden=true;'
    +'document.querySelectorAll(".r,.bar,.slow").forEach(function(x){x.style.display="none"})},1000)})()')}catch(_){}
  return new Promise(end=>{
    let run=0,done=false,last=0,told=false;
    const quit=()=>{clearInterval(iv);end()};
    const go=()=>{
      const my=++run;last=Date.now();told=false;
      say('Preparing '+name+'\u2026',usual,false,true);
      get((f,label)=>{
        if(done||my!==run)return;
        last=Date.now();
        if(told){told=false;say('',usual,false,true)}
        if(el('m'))el('m').textContent=(label||'Loading')+' '+name+(f>0&&f<1?' \u00b7 '+Math.round(f*100)+'%':'\u2026');
      }).then(x=>{
        if(done||win.closed)return;
        done=true;put(x);quit();
      }).catch(e=>{
        if(done||my!==run||win.closed)return;
        told=true;
        say('Couldn\u2019t load '+name,'Check your Wi-Fi, then try again. If it keeps happening, GitHub may be blocked on this network. ('+String(e&&e.message||e).slice(0,140)+')',true,false);
        toast('Failed to load '+name,'err');
      });
    };
    const iv=setInterval(()=>{
      if(win.closed||done){quit();return}
      if(!told&&Date.now()-last>STALL){told=true;say('Still waiting for '+name+'\u2026','Nothing has arrived for a while. Your Wi-Fi may be slow, or GitHub isn\u2019t answering. It\u2019s still trying, or you can start over.',true,true)}
    },1000);
    if(el('rt'))el('rt').onclick=go;
    go();
  });
}
async function openInTab(h,opt){
  opt=opt||{};
  const direct=!needsText(h);
  const win=openBlank();                       // must happen straight from the click
  if(!win){popupBlocked(h);return null}
  try{splashInto(win,h.name)}catch(_){}
  stampIdentity(win);
  if(!willRefuse(h))askClose(win);
  armTrouble(h);
  cloakAfterLaunch();
  if(opt.ready&&!READY_DONE)await READY;
  if(direct){
    /* a site known to refuse framing can only ever work as the tab itself */
    /* 3.3.3: with a cloak on, Separate tab frames the site too, so the tab
       keeps the cloak's name and icon instead of becoming the app's own */
    if(!willRefuse(h)){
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
  let first=true;
  await loadInto(win,h.name,async say=>{
    const pg=h.repo?rlProgress(h.name):null,wait=first?loadDelay():0;first=false;
    try{const [text]=await Promise.all([appText(h,(f,l)=>{say(f,l);if(pg)pg.fn(f,l)}),new Promise(r=>setTimeout(r,wait))]);return text}
    finally{if(pg)pg.done()}
  },text=>rlWatch(h,tabFrame(win,h,{srcdoc:text})));
  return win;
}
/* a second click on the same app while it is still starting is the same launch, not another tab */
const openLock={};
function launch(h){
  if(!h)return;
  if(h.main){mainFlow();return}
  if(!h.url){toast(h.name+' has no link yet.','err');return}
  const k=h.key||h.url,t=Date.now();if(openLock[k]&&t-openLock[k]<1200)return;openLock[k]=t;
  uiSay('launch');
  pushRecent(h);openInTab(h,{ready:true});
  if(at==='home')fillHomeDynamic();
}
const launchExternal=launch;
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
      try{splashInto(win,h.name)}catch(_){}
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
  try{splashInto(win,h.name)}catch(_){}
  stampIdentity(win);
  cloakAfterLaunch();
  const pg=rlProgress(h.name);
  appText(h,pg.fn).then(text=>{
    pg.done();if(win.closed)return;
    if(h.repo&&h.repo.live){rlWatch(h,tabFrame(win,h,{srcdoc:text}));return}      // stays in a frame, so an update can be swapped in
    const g=cloakGuard();
    writeInto(win,g?rlInject(text,g):text);setTimeout(()=>stampIdentity(win,h.name),30);
  }).catch(()=>{pg.done();try{win.close()}catch(_){}toast('Failed to load '+h.name,'err')});
}
/* ---- popup blocked: say so plainly, offer a retry and a fallback ---- */
let pbFor=null;
function popupBlocked(h){
  pbFor=h||null;
  const bg=$('#pbBg');if(!bg)return;
  $('#pbName').textContent=h?h.name:'the launcher';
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
  if(!bg.classList.contains('show'))uiSay('open');
  clearTimeout(bg._mt);bg.classList.remove('closing');bg.classList.add('show');
}
function modalHide(bg){
  if(!bg||!bg.classList.contains('show'))return;
  if(!bg.classList.contains('closing'))uiSay('close');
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
   +'<div class="tx"><b>Didn’t load?</b><small>If '+esc(h.name)+' didn’t open, close that tab and try again.</small></div>'
   +'<button class="btn pri sm" type="button" id="trIf">Try again</button>'
   +'<button class="tclose" type="button" id="trX" aria-label="Dismiss">'+svgi('x')+'</button>';
  document.body.appendChild(e);trEl=e;
  requestAnimationFrame(()=>requestAnimationFrame(()=>e.classList.add('in')));
  e.querySelector('#trX').onclick=hideTrouble;
  e.querySelector('#trIf').onclick=()=>{hideTrouble();launch(h)};
  trT=setTimeout(hideTrouble,10000);
}

