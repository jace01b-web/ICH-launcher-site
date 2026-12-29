/* ===================== QUICK PAUSE =====================
   A neutral, launcher-branded screen that covers the interface until you bring
   it back. It is a privacy and focus feature: it changes what is on your screen
   and nothing else. It makes no difference to what your browser has recorded,
   what your network sees, or what any monitoring software on the device logs. */
const pauseKey=()=>String(store.get('pkey','k')||'k').toLowerCase();
const keyLabel=k=>k===' '?'Space':(k&&k.length===1?k.toUpperCase():(k||'K'));
const autoPause=()=>store.get('hide',true)!==false;
/* 3.3.2: the one "hide it now" action behind the top-bar and sidebar buttons.
   Cloak mode: your cloak site, framed over the launcher (the same as K).
   Normal mode: Quick Pause, as before. */
function quickHide(why){
  /* the first time it is done with the button, say how to get back before the screen is covered */
  if(why==='button'&&store.get('hideTip',false)!==true){
    store.set('hideTip',true);toast('Press '+keyLabel(pauseKey())+' or Esc to come back');setTimeout(()=>quickHide('button'),1700);return;
  }
  if(cloakOn())cloakOpen(why||'button');else qpOn(why||'button')}
let qpWhy='',qpRebind=false,qpClockT=0,qpReturn=null,qpT=0;
/* ---- what is covering the launcher, in one place ----
   The viewer, Quick Pause, the cloak screen and the full-screen hub all sit
   over the launcher. While any of them does, the page under it is locked
   (so a wheel over the cover can't scroll the launcher away from where you
   left it) and the background stops animating — nobody can see it, so it
   should cost nothing. html{scrollbar-gutter:stable} means taking the
   scrollbar away cannot shift the layout by its width. */
const qpEl=()=>$('#qpause');
const qpShown=()=>{const e=qpEl();return !!e&&e.classList.contains('on')&&!e.classList.contains('out')};
function lockScroll(){
  const lock=(V.classList.contains('show')&&!V.classList.contains('closing'))||qpShown()||CK.on;
  ROOT.style.overflow=lock?'hidden':'';
}
function coverSync(){
  const cov=(V.classList.contains('show')&&!V.classList.contains('closing'))||qpShown()||CK.on||ROOT.classList.contains('app-open');
  ROOT.classList.toggle('covered',cov);
  if(!cov){
    try{fxWake()}catch(_){}
  }
}
/* Quick Pause, 3.1: the screen fades in and the mark, the title and the
   text settle in a beat behind it; resuming fades it back out. "Away"
   (switching tabs) is instant on purpose — the cover has to be up before the
   browser takes its tab thumbnail, not 300ms later. Re-entrant: pausing
   during the exit cancels the exit, and the timers are owned here. */
function qpOn(why){
  const el=qpEl();if(!el)return;
  if(qpShown())return;
  clearTimeout(qpT);
  qpWhy=why||'button';
  if(!el.classList.contains('on'))qpReturn=document.activeElement;
  el.classList.remove('out');
  el.classList.add('on');el.setAttribute('aria-hidden','false');
  if(why==='away'||effects()==='off')el.classList.add('in','now');
  else{el.classList.remove('now');requestAnimationFrame(()=>requestAnimationFrame(()=>{if(qpShown())el.classList.add('in')}))}
  lockScroll();coverSync();
  const k=$('#qpKey');if(k)k.textContent=keyLabel(pauseKey());
  qpClock();clearInterval(qpClockT);qpClockT=setInterval(qpClock,10000);
  const b=$('#qpResume');if(b)setTimeout(()=>{try{b.focus({preventScroll:true})}catch(_){}},30);
}
function qpOff(){
  const el=qpEl();if(!el||!qpShown())return;
  el.classList.remove('in','now');el.classList.add('out');el.setAttribute('aria-hidden','true');
  qpWhy='';clearInterval(qpClockT);qpClockT=0;
  const fin=()=>{clearTimeout(qpT);el.classList.remove('on','out');lockScroll();coverSync()};
  lockScroll();
  if(effects()==='off')fin();else qpT=setTimeout(fin,300);
  try{if(qpReturn&&qpReturn.focus&&qpReturn.isConnected)qpReturn.focus({preventScroll:true})}catch(_){}
  qpReturn=null;
}
function qpClock(){
  const c=$('#qpClock');if(!c)return;
  const n=now(),h24=store.get('h24',true);
  c.textContent=n.toLocaleTimeString([],{hour:'numeric',minute:'2-digit',hour12:!h24})
   +' · '+n.toLocaleDateString([],{weekday:'long',month:'long',day:'numeric'});
}
/* ---- switching away ----
   With "Pause when I switch away" on, leaving the tab covers the launcher and
   coming back uncovers it. In Normal mode the cover is Quick Pause; in Cloak
   mode it is your cloak site, the same thing K shows. */
function awayCover(){
  if(!autoPause())return;
  if(qpShown()||CK.on)return;
  if(cloakOn())cloakOpen('away');else qpOn('away');
}
function awayBack(){
  if(qpWhy==='away')qpOff();
  else if(CK.on&&CK.why==='away')cloakClose();
}
/* 3.7: being visible again is not the same as being back. Another window moving off this one, or the
   overview screen on a Chromebook, makes the tab visible while you are still somewhere else, and that used
   to take the cover down. It now also waits for the tab to have focus. */
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)awayCover();
  else setTimeout(()=>{if(document.hasFocus())awayBack()},60);
});
addEventListener('blur',()=>{
  if(!autoPause())return;
  setTimeout(()=>{if(!document.hasFocus())awayCover()},0);
});
addEventListener('focus',awayBack);
/* 3.7: while you are inside an app the launcher is showing, the app has the focus, so the launcher gets no
   blur event when you leave the window. This looks for itself, and acts only when the answer changes. */
let awayFoc=document.hasFocus();
setInterval(()=>{
  const f=document.hasFocus();if(f===awayFoc)return;
  awayFoc=f;
  if(f)awayBack();else awayCover();
},250);
/* ---- the shortcut ----
   Normal mode: K toggles Quick Pause, exactly as before.
   Cloak mode:  K shows your cloak site over the launcher, and K again (or
                Esc) brings the launcher back. 3.3.4: K used to do nothing the
                second time, which left people stuck on the cover. A press
                within half a second of opening is still ignored, so a double
                tap doesn't flash the launcher. K still resumes Quick Pause if
                it is up, and the key itself is the one set in Settings. */
document.addEventListener('keydown',e=>{
  const pOn=qpShown();
  if(e.key==='Escape'&&!qpRebind){
    if(pOn){e.preventDefault();e.stopImmediatePropagation();qpOff();return}
    if(CK.on){e.preventDefault();e.stopImmediatePropagation();cloakClose();return}
  }
  if(qpRebind||e.repeat||e.ctrlKey||e.metaKey||e.altKey||!e.key)return;
  if(e.key.toLowerCase()!==pauseKey())return;
  const t=e.target||{};
  if(e.key.length===1&&(/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName||'')||t.isContentEditable))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(pOn){qpOff();return}
  if(CK.on){if(Date.now()-(CK.at||0)>500)cloakClose();return}
  if(cloakOn())cloakOpen('key');else qpOn('key');
},true);

