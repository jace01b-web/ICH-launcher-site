/* ===================== NAVIGATION ===================== */
const TABS=[['home','home','🏠','Home'],['lib','games','🎮','Games'],['px','globe','🌐','Proxies'],['favs','star','⭐','Favorites'],['set','cog','⚙️','Settings']];
const ORD=TABS.map(t=>t[0]);
let at='';
function renderNav(){
  const nav=$('#nav');if(!nav)return;
  const tabsHtml='<div class="tabs" id="tabs"><i class="ind" id="ind"></i>'
   +TABS.map(([k,ic,em,n])=>'<button type="button" data-s="'+k+'" aria-label="'+n+'">'
      +'<span class="ni">'+svgi(ic)+'</span>'
      +'<b>'+n+'</b>'+(k==='favs'?'<em id="fb"></em>':'')+'</button>').join('')
   +'</div>';
  nav.innerHTML='<div class="brand"><span class="bi">'+ichMark({label:'ICH'})+'</span>'
    +'<span class="bt"><b>Itsukis Chat Hub</b><small>Launcher '+LVER+'</small></span></div>'
    +'<div class="nlabel">Library</div>'+tabsHtml
    +'<div class="nspace"></div>'
    +'<div class="nfoot">'
      +'<button class="nbtn" id="navTab" type="button">'+svgi('tab')+'<span>Open in separate tab</span></button>'
      +'<button class="nbtn" id="navCloak" type="button" hidden><img class="nck" id="navCkIc" alt="" width="17" height="17"><span id="navCkTx">Show cloak</span><s><kbd id="navCloakKey"></kbd></s></button>'
      +'<button class="nbtn" id="navPause" type="button">'+svgi('pause')+'<span>Quick Pause</span><s><kbd id="navPauseKey"></kbd></s></button>'
      +'<button class="nbtn" id="navDl" type="button">'+svgi('dl')+'<span>Download launcher</span></button>'
    +'</div>';
  $('#tabs').onclick=e=>{const b=e.target.closest('button');if(b){go(b.dataset.s);closeDrawer()}};
  $('#navTab').onclick=()=>{closeDrawer();openTabDialog()};
  $('#navPause').onclick=()=>{closeDrawer();quickHide('button')};
  $('#navCloak').onclick=()=>{closeDrawer();cloakOpen('button')};
  $('#navDl').onclick=dlLauncher;
  navKeySync();
  /* the phone and tablet tab bar: the same five sections, always in reach */
  const mt=$('#mtabs');
  if(mt){
    mt.innerHTML='<i class="mind" id="mind"></i>'+TABS.map(([k,ic,,n])=>'<button type="button" data-s="'+k+'" aria-label="'+n+'">'
      +'<span class="mi2">'+svgi(ic)+(k==='favs'?'<em id="mfb"></em>':'')+'</span><b>'+n+'</b></button>').join('');
    mt.onclick=e=>{const b=e.target.closest('button[data-s]');if(b){closeDrawer();go(b.dataset.s)}};
  }
  badge();ind();
}
/* The shortcut hint follows the mode: in Cloak mode the key belongs to the
   cloak button, in Normal mode to Quick Pause. Quick Pause itself is always
   there as a button, whatever the key does. */
function navKeySync(){
  const on=cloakOn(),s=cloakSite(),k=keyLabel(pauseKey());
  const c=$('#navCloak'),pk=$('#navPauseKey'),ck=$('#navCloakKey');
  if(c){c.hidden=!on;const tx=$('#navCkTx');if(tx)tx.textContent='Show '+s.n;const ic=$('#navCkIc');if(ic)ic.src=cloakIconSrc(s);c.title=s.n+' ('+k+')'}
  if(ck)ck.textContent=k;
  if(pk){pk.textContent=k;pk.parentNode.hidden=on}
  /* 3.3.2: in Cloak mode the sidebar's quick-hide is the "Show <site>"
     button above, so the Quick Pause one steps aside; the top-bar button
     becomes "Quick hide" and shows the cloak site too (see quickHide) */
  const np=$('#navPause');if(np)np.hidden=on;
  const tp=$('#btnPause');
  if(tp){tp.title=(on?'Quick hide — show '+s.n:'Quick Pause')+' ('+k+')';const lb=tp.querySelector('.lb');if(lb)lb.textContent=on?'Quick hide':'Quick Pause'}
}
function renderTopbar(){
  const tb=$('#topbar');if(!tb)return;
  tb.hidden=false;
  tb.innerHTML='<button class="menub" id="menub" type="button" aria-label="Menu" aria-expanded="false">'+svgi('menu')+'</button>'
   +'<div class="sbar" id="sbarTop"><svg class="si" viewBox="0 0 24 24" aria-hidden="true"><path d="'+PATHS.search+'"/></svg>'
     +'<input class="search" id="q" placeholder="Search games, apps, hubs and proxies…" autocomplete="off" spellcheck="false" aria-label="Search" role="combobox" aria-expanded="false" aria-controls="sres" aria-autocomplete="list">'
     +'<kbd title="Press / to search">/</kbd><button class="sclear" id="qClear" type="button" aria-label="Clear search">'+svgi('x')+'</button>'
     +'<div class="sres" id="sres" role="listbox" aria-label="Search results" hidden></div></div>'
   +'<div class="tspace"></div>'
   +'<div class="tact">'
     +hmBtnHtml()
     +'<button class="holchip" id="holChip" type="button" hidden></button>'
     +'<button class="abtn" id="btnTab" type="button" title="Open the launcher in a separate tab">'+svgi('tab')+'<span class="lb">Separate tab</span></button>'
     +'<button class="abtn pz" id="btnPause" type="button" title="Quick Pause">'+svgi('pause')+'<span class="lb">Quick Pause</span></button>'
     +'<button class="abtn icon" id="btnSet" type="button" title="Settings" aria-label="Settings">'+svgi('cog')+'</button>'
   +'</div>';
  $('#menub').onclick=()=>toggleDrawer();
  $('#btnTab').onclick=()=>openTabDialog();
  $('#btnPause').onclick=()=>quickHide('button');
  $('#btnSet').onclick=()=>go('set');
  $('#holChip').onclick=()=>{go('set');showCat('themes')};
  wireSearch($('#q'));
  holChip();
  hmWireBtn();
  navKeySync();
}
function ind(){
  const t=$('#tabs');
  /* the bottom tab bar on phones and tablets follows the same section */
  const mt=$('#mtabs');
  if(mt){
    const mb=$('[data-s="'+at+'"]',mt),mi=$('#mind');
    $$('button',mt).forEach(x=>{const on=x===mb;x.classList.toggle('on',on);x.setAttribute('aria-current',on?'page':'false')});
    if(mb&&mi&&mb.offsetWidth){
      if(!ind.mdone)mi.style.transition='none';
      mi.style.width=mb.offsetWidth+'px';mi.style.transform='translate3d('+mb.offsetLeft+'px,0,0)';
      if(!ind.mdone){void mi.offsetWidth;mi.style.transition='';ind.mdone=true}
      mt.classList.add('ready');
    }
  }
  if(!t)return;
  const b=$('[data-s="'+at+'"]',t),i=$('#ind');
  $$('button',t).forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-current',on?'page':'false')});
  if(!b||!i)return;
  /* 3.1: the marker is the whole highlight now — a glass pill the size of
     the active item, carrying the accent bar on its left edge — and it slides
     from item to item, so changing section reads as one movement instead of
     one highlight vanishing and another appearing. */
  const h=b.offsetHeight;
  if(!h)return;
  if(!ind.done)i.style.transition='none';
  i.style.width=b.offsetWidth+'px';
  i.style.height=h+'px';
  i.style.transform='translate3d('+b.offsetLeft+'px,'+b.offsetTop.toFixed(1)+'px,0)';
  if(!ind.done){void i.offsetHeight;i.style.transition='';ind.done=true}
  t.classList.add('ready');          /* fades the marker in on first place */
}
function badge(){
  const n=fav().length;
  const e=$('#fb');if(e)e.textContent=n||'';
  const m=$('#mfb');if(m)m.textContent=n||'';
  ind();
}
/* mobile drawer */
function toggleDrawer(on){
  const want=on===undefined?!ROOT.classList.contains('drawer'):!!on;
  ROOT.classList.toggle('drawer',want);
  const m=$('#menub');if(m)m.setAttribute('aria-expanded',want);
}
const closeDrawer=()=>toggleDrawer(false);
$('#navscrim').onclick=closeDrawer;

const RENDER={home:renderHome,lib:renderLib,px:renderPx,favs:renderFavs,set:renderSet};
/* ---------- navigating between sections ----------
   The transition is built so that the failure modes are impossible rather
   than unlikely:

   · the incoming section is rendered, shown and interactive in the same
     turn as the click, so navigation is never delayed by an animation and
     a button is never dead while one is running;
   · exactly one section may be on its way out, and goClear() ends it
     outright — so hammering the tabs cannot stack layers, cannot leave two
     sections visible, and cannot leave an invisible one swallowing taps;
   · every other section is hard-reset on each pass, inline styles included,
     so a stray class from any earlier run cannot survive into this one;
   · cleanup has two independent triggers, animationend and a timer, so a
     transition interrupted by a hidden tab or a design-mode switch still
     tidies up after itself;
   · the token is checked before the history write, so the slowest navigation
     of a rapid burst cannot overwrite the hash of the newest one.         */
let goTok=0,goLeave=null,goT=0;
/* 3.1: where each section was scrolled to. Coming back to a section puts you
   on the same row you left rather than at the top — the way tabs in a
   desktop app behave. A section you have not visited yet starts at the top,
   which is the top-level behaviour 3.0 had. */
const goScroll={};
/* the thing that scrolls: the window, or the desktop-mode window's body */
const osScroller=()=>ROOT.classList.contains('os-mode')?$('#osBody'):null;
function scY(){const o=osScroller();return o?o.scrollTop:(window.scrollY||0)}
function scTo(y){const o=osScroller();if(o)o.scrollTop=y;else scrollTo({top:y,behavior:'instant'})}
function scMax(){const o=osScroller(),de=document.documentElement;return Math.max(0,o?o.scrollHeight-o.clientHeight:de.scrollHeight-de.clientHeight)}
function goClear(){
  clearTimeout(goT);goT=0;
  const el=goLeave;goLeave=null;
  if(!el)return;
  el.classList.remove('leaving');
  el.style.top='';el.style.left='';el.style.right='';
}
function go(n,opts){
  if(!ORD.includes(n))n='home';
  if(n===at)return;
  opts=opts||{};
  closePop();
  ddClose(true);                   /* its trigger is about to be replaced */
  searchClose();
  goClear();                       /* whatever was leaving is gone now */
  const tok=++goTok,prev=at&&$('#s-'+at),el=$('#s-'+n);
  if(!el)return;
  const stage=$('#stage');
  const y0=scY();
  if(at)goScroll[at]=y0;
  /* forward through the navigation order enters from the right, back from
     the left; the one leaving goes the other way */
  const from=ORD.indexOf(at),to=ORD.indexOf(n);
  if(stage)stage.style.setProperty('--sx',to<from?-1:1);
  const anim=effects()!=='off'&&!reduce;

  $$('.sv').forEach(x=>{
    if(x===el)return;
    x.classList.remove('on','leaving');
    x.style.top='';x.style.left='';x.style.right='';
  });

  let padTop=0;
  if(anim&&prev&&prev!==el){
    /* Lift it onto its own layer at the stage's content box. An absolutely
       positioned child is laid out against the padding box, so the stage's
       own padding has to be put back by hand or the section would jump by
       that much on its way out. The stage clips (overflow:clip), so the
       outgoing layer can never add scroll height for the instant it exists. */
    try{
      const cs=getComputedStyle(stage);
      padTop=parseFloat(cs.paddingTop)||0;
      prev.style.top=padTop+'px';
      prev.style.left=cs.paddingLeft;
      prev.style.right=cs.paddingRight;
    }catch(_){}
    prev.classList.remove('on');
    prev.classList.add('leaving');
    goLeave=prev;
    goT=setTimeout(()=>{if(goTok===tok)goClear()},460);
  }

  at=n;ind();
  RENDER[n]();
  el.classList.add('on');
  /* the node is reused, so the enter animation has to be restarted by hand */
  if(anim){el.style.animation='none';void el.offsetWidth;el.style.animation=''}
  /* Where to land: the remembered row, clamped to what the new section can
     actually scroll to. The outgoing layer is then shifted by exactly the
     scroll change, so it stays put on screen while it fades instead of
     jumping by however far the page moved under it. */
  let y=opts.top?0:(goScroll[n]||0);
  if(y>0){const mx=scMax();if(y>mx)y=mx}
  if(goLeave&&goLeave===prev)prev.style.top=(padTop+(y-y0)).toFixed(1)+'px';
  scTo(y);
  segs.forEach(s=>s.place());
  if(n==='set')setInd();            /* measured now that the section is visible */
  if(tok!==goTok)return;
  try{if(!inBlank())history.replaceState(null,'','#'+n)}catch(_){}
}
/* the moment the sweep-out finishes, rather than waiting for the backstop */
document.addEventListener('animationend',e=>{
  if(e.animationName==='mvout'&&goLeave&&e.target===goLeave)goClear();
});
const gotoSection=go;

