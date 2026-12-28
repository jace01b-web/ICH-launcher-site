/* ===================== THEME ENGINE ===================== */
let curKey=null,decoTimer=0,curRes=null;
/* Accent: "theme" (the 3.0 default) takes its colour from whatever theme is on,
   so a holiday recolours buttons, highlights and the ambient light together.
   The fixed accents stay available, and an explicitly saved choice is kept. */
const ACCENTS=[['theme','Match theme (default)'],['modern','Graphite'],['blue','Blue'],['violet','Violet'],['teal','Teal'],['rose','Rose']];
function accentPref(){const v=store.get('accent','theme');return ACCENTS.some(a=>a[0]===v)?v:'theme'}
/* ---- which theme is on ----
   `theme` is the user's normal theme and is never overwritten by a holiday.
   With "Automatically apply holiday themes" on, a holiday from the calendar
   (movable ones included) is shown over it for as long as the holiday window
   lasts, and the normal theme comes back by itself afterwards. ?theme=key in
   the address bar still forces any theme, for previews. */
const autoHol=()=>store.get('autoHoliday',true)!==false;
function baseTheme(){const p=store.get('theme',THEME_DEF);return(p&&p!=='auto'&&TH[p])?p:THEME_DEF}
function resolveTheme(){
  const base=baseTheme();
  const forced=Q.get('theme');if(forced&&TH[forced])return{k:forced,auto:false,base,forced:true};
  if(autoHol()){const h=autoTheme();if(h&&h!=='default'&&TH[h])return{k:h,auto:true,base}}
  return{k:base,auto:false,base};
}
/* readable text on the accent: dark ink on light accents (gold, mint, graphite) */
function inkFor(hex){
  const m=/^#?([0-9a-f]{6})$/i.exec(String(hex||'').trim());if(!m)return '#fff';
  const n=parseInt(m[1],16),c=[n>>16&255,n>>8&255,n&255].map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});
  return(.2126*c[0]+.7152*c[1]+.0722*c[2])>.42?'#0b0b12':'#fff';
}
function applyTheme(opts){
  opts=opts||{};
  const r=resolveTheme(),t=TH[r.k],s=ROOT.style;
  const changed=r.k!==curKey;
  curRes=r;
  ['a','b','c','g1','g2'].forEach(n=>s.setProperty('--'+n,t[n]));
  s.setProperty('--bgx',t.x||'none');
  ROOT.dataset.theme=r.k;
  ROOT.dataset.season=seasonal(r.k)?'on':'off';
  ROOT.classList.toggle('hol-auto',!!r.auto);
  const acc=accentPref();
  ROOT.dataset.accent=acc;
  s.setProperty('--ac-ink',inkFor(acc==='theme'?t.a:(ACCENT_SW[acc]||t.a)));
  identitySync();
  rippleTint(acc==='theme'?t.a:(ACCENT_SW[acc]||t.a));
  holChip();
  if(changed){
    curKey=r.k;
    decoPaint(opts.instant);
    applyEffects();
    if(opts.burst&&r.k==='halloween'&&effects()==='full'&&themeFxOn())hwBurst();
    if(window._onTheme)window._onTheme(r,t);
  }
  return r;
}
/* Hanging scenery for holiday themes; the aurora ribbons and the neon grid for
   the two everyday themes that are built around them. Everything else stays
   calm. Off with the Seasonal decorations switch. */
function decoPaint(instant){
  const d=$('#deco');if(!d)return;
  const k=curKey,t=TH[k]||TH.default;
  const html=!themeFxOn()?'':SCENES[k]?sceneHtml(k):seasonal(k)?buildDeco(t):(t.special==='aurora'||t.special==='neon')?buildDeco({special:t.special}):'';
  ROOT.classList.toggle('xm-side',!!html&&t.special==='xmas');
  xmFront(!!html&&t.special==='xmas');           /* the falling snow, in front of the glass */
  d.classList.add('out');clearTimeout(decoTimer);
  decoTimer=setTimeout(()=>{
    sceneStop();d.innerHTML=html;d.classList.remove('out');sceneStart();
    const hw=$('#hwDeco');if(hw){void hw.offsetWidth;requestAnimationFrame(()=>requestAnimationFrame(()=>hw.classList.add('in')))}
  },instant?0:260);
}
/* 3.1: a theme change cross-fades the whole launcher from the old colours to
   the new ones (the View Transitions API, where the browser has it) instead
   of every surface snapping at once. Off, reduced motion, a hidden tab or an
   older browser simply get the instant change. */
let vtBusy=false;
function themeSwap(fn){
  /* one cross-fade at a time: a second change while one is running simply
     applies straight away, so rapid clicking can never stack or skip one */
  if(!vtBusy&&effects()!=='off'&&!(reduce&&!ROOT.classList.contains('fx-override'))&&!document.hidden&&document.startViewTransition){
    try{
      vtBusy=true;
      const vt=document.startViewTransition(()=>{fn()});
      const done=()=>{vtBusy=false};
      vt.finished.then(done,done);
      if(vt.ready)vt.ready.catch(()=>{});
      if(vt.updateCallbackDone)vt.updateCallbackDone.catch(()=>{});
      return;
    }catch(_){vtBusy=false}
  }
  fn();
}
function pickTheme(k){
  if(!TH[k])return;
  themeSwap(()=>{
    store.set('theme',k);
    const r=applyTheme({burst:true});
    refreshThemeUI();
    if(r.auto&&r.k!==k)toast('Saved as your theme. '+TH[r.k].n+' is showing until the holiday ends.');
    else toast(TH[k].n+' theme on');
  });
}
/* The calendar is checked once a minute, and again whenever the tab comes back,
   so a launcher left open overnight still changes over at midnight — and goes
   back to the normal theme when the holiday window closes. */
function themeRecheck(){
  if(document.hidden)return;
  const r=resolveTheme();
  if(r.k!==curKey){applyTheme({burst:true});refreshThemeUI()}
}
setInterval(themeRecheck,60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)themeRecheck()});
/* The little indicator in the top bar: only there while a holiday theme is
   being applied automatically. Clicking it opens the theme settings. */
function holChip(){
  const c=$('#holChip');if(!c)return;
  const r=curRes||resolveTheme(),t=TH[r.k]||TH.default;
  if(!r.auto){c.hidden=true;return}
  c.hidden=false;
  c.innerHTML='<span class="hc-e" aria-hidden="true">'+t.e+'</span><b>'+esc(t.n)+'</b><em>Auto</em>';
  c.title=t.n+' theme is being applied automatically. Your own theme returns after the holiday.';
  c.setAttribute('aria-label',c.title);
}

/* A theme card: a miniature of the launcher in that theme — its background
   and light, its three accent colours, and a sketch of the interface — so the
   picker shows what you will get rather than only naming it. */
function tile(k,i){
  const t=TH[k],r=curRes||resolveTheme(),act=r.base===k,live=curKey===k;
  const nowK=autoTheme()===k&&!EVERYDAY.includes(k);
  const st='--tg1:'+t.g1+';--tg2:'+t.g2+';--ta:'+t.a+';--tb:'+t.b+';--tc:'+t.c+';--i:'+i;
  let badge='';
  if(act)badge='<span class="tt-b on">'+svgi('check')+'Your theme</span>';
  else if(live)badge='<span class="tt-b live">Showing</span>';
  else if(nowK)badge='<span class="tt-b now">Today</span>';
  const th=sceneThumb(k);
  return '<button class="tt'+(act?' act':'')+(live?' live':'')+'" type="button" data-th="'+k+'" style="'+st+'" aria-pressed="'+act+'" aria-label="'+esc(t.n)+' theme">'
   +'<div class="pv'+(th?' sc-pv" style="background-image:url('+th+')':'')+'" aria-hidden="true"><i class="pv-o a"></i><i class="pv-o b"></i>'
     +'<span class="pv-ui"><s></s><s></s><s></s></span><span class="pv-e">'+t.e+'</span>'
     +'<span class="pv-sw"><i></i><i></i><i></i></span></div>'
   +badge
   +'<b>'+esc(t.n)+'</b><small>'+esc(themeLabel(k))+'</small></button>';
}
function tgrid(){
  let i=0;
  let h='<div class="tg-h">Everyday themes</div><div class="tgrid">'+EVERYDAY.map(k=>tile(k,i++)).join('')+'</div>';
  h+='<div class="tg-h">Holiday themes <span>— pick one any time, or let the calendar do it</span></div><div class="tgrid">'+holidayOrder().map(k=>tile(k,i++)).join('')+'</div>';
  return h;
}
const popEl=$('#pop');let popT;
function openPop(){
  if(!popEl)return;
  clearTimeout(popT);popEl.classList.remove('closing');
  popEl.innerHTML='<h5>Choose a theme</h5>'+tgrid();popEl.hidden=false;
  const b=$('#themeBtn');if(b)b.setAttribute('aria-expanded','true');
  const a=$('.tt.act',popEl);if(a)setTimeout(()=>a.scrollIntoView({block:'nearest'}),60);
}
function closePop(){
  if(!popEl||popEl.hidden||popEl.classList.contains('closing'))return;
  popEl.classList.add('closing');
  const b=$('#themeBtn');if(b)b.setAttribute('aria-expanded','false');
  popT=setTimeout(()=>{popEl.hidden=true;popEl.classList.remove('closing')},180);
}
function themeClick(e){const b=e.target.closest('[data-th]');if(!b)return false;pickTheme(b.dataset.th);return true}
if(popEl)popEl.addEventListener('click',themeClick);
document.addEventListener('click',e=>{
  if(popEl&&!popEl.hidden&&!e.composedPath().includes(popEl)&&!e.target.closest('#themeBtn'))closePop();
});
function holStatusHtml(){
  const r=curRes||resolveTheme(),t=TH[r.k]||TH.default,base=TH[r.base]||TH.default;
  if(r.auto){
    const h=nearest(r.k);
    return '<div class="hstat on"><span class="hs-e">'+t.e+'</span><div><b>'+esc(t.n)+' is being applied automatically</b>'
      +'<small>'+(h?'Until '+fm(h.e,{month:'long',day:'numeric'})+'. ':'')+'Then your theme, '+esc(base.n)+', comes back by itself.</small></div></div>';
  }
  const nh=nextHoliday();
  const nx=nh&&TH[nh.k]?TH[nh.k].e+' '+TH[nh.k].n+(nh.days?(nh.days===1?' tomorrow':' in '+nh.days+' days'):' today'):'';
  return '<div class="hstat"><span class="hs-e">'+(autoHol()?'📅':'🗓️')+'</span><div><b>'
    +(autoHol()?'No holiday right now':'Holiday themes are off')+'</b><small>'
    +(autoHol()?(nx?'Next up: '+esc(nx)+'.':'')
              :'Your theme stays on all year.'+(nx?' Next holiday: '+esc(nx)+'.':''))
    +'</small></div></div>';
}
/* 3.1: the theme cards are updated where they stand. 3.0 rebuilt the whole
   grid on every pick, which replayed every card's entrance animation — the
   grid blinked out and back in under your pointer each time you chose one. */
function ttRefresh(box){
  const r=curRes||resolveTheme(),nowAuto=autoTheme();
  $$('.tt[data-th]',box).forEach(b=>{
    const k=b.dataset.th,act=r.base===k,live=curKey===k,nowK=nowAuto===k&&!EVERYDAY.includes(k);
    b.classList.toggle('act',act);b.classList.toggle('live',live);b.setAttribute('aria-pressed',act);
    const want=act?'on':live?'live':nowK?'now':'';
    const old=$('.tt-b',b),have=old?(old.classList.contains('on')?'on':old.classList.contains('live')?'live':'now'):'';
    if(want===have)return;
    if(old)old.remove();
    if(want){
      const s=document.createElement('span');s.className='tt-b '+want;
      s.innerHTML=want==='on'?svgi('check')+'Your theme':want==='live'?'Showing':'Today';
      b.insertBefore(s,$('b',b));
    }
  });
}
function refreshThemeUI(){
  if(popEl&&!popEl.hidden){const sc=popEl.scrollTop;popEl.innerHTML='<h5>Choose a theme</h5>'+tgrid();popEl.scrollTop=sc}
  const sg=$('#sg');if(sg){if($('.tt',sg))ttRefresh(sg);else sg.innerHTML=tgrid()}
  const r=curRes||resolveTheme();
  const nowT=$('#setThemeNow');if(nowT){const t=TH[curKey]||TH.default;nowT.textContent=t.e+' '+t.n+(r.auto?' · automatic':r.forced?' · preview':'')}
  const hs=$('#holStatus');if(hs)hs.innerHTML=holStatusHtml();
  const tg=$('#tah');if(tg){const on=autoHol();tg.classList.toggle('on',on);tg.setAttribute('aria-checked',on)}
  holChip();
}

