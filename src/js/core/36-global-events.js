/* ===================== GLOBAL EVENTS ===================== */
$('#stage').addEventListener('click',e=>{
  if(themeClick(e))return;
  const g=e.target.closest('[data-go]');
  if(g){go(g.dataset.go);if(g.dataset.cat&&typeof showCat==='function')showCat(g.dataset.cat);return}
  if(e.target.closest('#homeDl')){
    dlLauncher();
    const hb=$('#homeDl');hb.classList.add('done');
    clearTimeout(hb._t);hb._t=setTimeout(()=>hb.classList.remove('done'),2200);
    return;
  }
  if(e.target.closest('#mainGo')){mainFlow();return}
  if(e.target.closest('#holTile')){go('set');setTimeout(()=>showCat('themes'),0);return}
  const f=e.target.closest('[data-fav]');if(f){e.stopPropagation();toggleFav(f.dataset.fav);return}
  const x=e.target.closest('[data-ext]');if(x){e.stopPropagation();launchExternal(byKey[x.dataset.ext]);return}
  const u=e.target.closest('[data-url]');
  if(u){e.stopPropagation();if(!openPlain(u.dataset.url))popupBlocked(null);return}
  const k=e.target.closest('[data-k]');
  if(k&&byKey[k.dataset.k]){const sr=$('#sres');if(sr)sr.hidden=true;launch(byKey[k.dataset.k])}
});
$('#stage').addEventListener('keydown',e=>{
  if((e.key==='Enter'||e.key===' ')&&e.target.matches('.card,.a-card,.hal-card,.tile.hol')){
    e.preventDefault();
    if(e.target.id==='holTile'){go('set');setTimeout(()=>showCat('themes'),0);return}
    launch(byKey[e.target.dataset.k]);
  }
});
/* pointer lighting, rAF-throttled: one style write per frame, never per move.
   3.1: the glass surfaces outside the stage — the top bar, the sidebar, the
   settings list, the quick panels — catch the same light, so the specular
   highlight on every piece of glass answers the pointer. Mouse and pen only:
   a finger has no hover. */
let hovEl=null,hovX=0,hovY=0,hovRaf=0;
const GLOW_SEL='.card,.feat,.a-card,.hal-card,.qpanel,.tile,.grpset,.setnav,.topbar,.nav,.loadnote,.opt,.dlcard,.ck-t,.tt,.modal';
document.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch'||effects()==='off')return;
  const c=e.target.closest&&e.target.closest(GLOW_SEL);if(!c)return;
  hovEl=c;hovX=e.clientX;hovY=e.clientY;
  if(hovRaf)return;
  hovRaf=requestAnimationFrame(()=>{
    hovRaf=0;if(!hovEl||!hovEl.isConnected)return;
    const r=hovEl.getBoundingClientRect();
    hovEl.style.setProperty('--mx',(hovX-r.left)+'px');
    hovEl.style.setProperty('--my',(hovY-r.top)+'px');
  });
},{passive:true});
document.addEventListener('keydown',e=>{
  const typing=/^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName||''))||e.target.isContentEditable;
  if(e.key==='Escape'){
    if($('#qpause').classList.contains('on')||CK.on)return;  // handled by Quick Pause / the cloak screen
    if(V.classList.contains('bare')){V.classList.remove('bare');return}
    if(V.classList.contains('show')){viewerClose();return}
    const open=$$('.modal-bg.show');
    if(open.length){
      /* the Chat Hub status dialog can't be dismissed mid-load: that would
         leave the launch running with nothing on screen to say so */
      open.forEach(b=>{if(b.id==='modeBg'&&launching)return;if(b.id==='modeBg')closeModeModal();else modalHide(b)});
      return;
    }
    if(ROOT.classList.contains('drawer')){closeDrawer();return}
    closePop();return;
  }
  if(typing||e.ctrlKey||e.metaKey||e.altKey)return;
  if(V.classList.contains('show')||$('#qpause').classList.contains('on')||CK.on)return;
  if($$('.modal-bg.show').length)return;
  if(e.key==='/'){
    e.preventDefault();
    const q=$('#q')||$('#lq');
    if(q){q.focus();q.select()}else{go('lib');setTimeout(()=>{const l=$('#lq');if(l)l.focus()},60)}
  }
  else if(e.key==='t'||e.key==='T'){go('set');setTimeout(()=>showCat('themes'),0)}
  else if(/^[1-5]$/.test(e.key))go(ORD[+e.key-1]);
});
let ttRaf=0;
const tt=$('#totop');
addEventListener('scroll',()=>{
  if(ttRaf)return;
  ttRaf=requestAnimationFrame(()=>{ttRaf=0;tt.classList.toggle('on',scrollY>480);ROOT.classList.toggle('scrolled',scrollY>120)});
},{passive:true});
tt.onclick=()=>scrollTo({top:0,behavior:effects()==='off'?'instant':'smooth'});

/* dialog wiring */
$('#qpResume').onclick=qpOff;
$('#stX').onclick=closeTabDialog;
$('#stCancel').onclick=closeTabDialog;
$('#stGo').onclick=doSeparateTab;
$('#stRetry').onclick=doSeparateTab;
$('#stBg').onclick=e=>{if(e.target.id==='stBg')closeTabDialog()};
$('#pbX').onclick=closePopupBlocked;
$('#pbClose').onclick=closePopupBlocked;
$('#pbRetry').onclick=()=>{const h=pbFor;closePopupBlocked();if(h)launch(h);else doSeparateTab()};
$('#pbFall').onclick=()=>{const h=pbFor;closePopupBlocked();if(h)viewerOpen(h)};
$('#pbBg').onclick=e=>{if(e.target.id==='pbBg')closePopupBlocked()};
$('#modeX').onclick=()=>{if(!launching)closeModeModal()};
$('#modeRetry').onclick=()=>{launching=false;launchMainFrame()};
$('#modeBg').onclick=e=>{if(e.target.id==='modeBg'&&!launching)closeModeModal()};

