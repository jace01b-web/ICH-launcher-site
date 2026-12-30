/* ======== js_onboarding.js ======== */
/* ===================== FIRST-RUN TOUR =====================
   A welcome panel, a guided tour that spotlights the real controls, and a
   finish screen. Completion is saved in this browser as
   ichl.onboarding.v1.done, so it is shown once and never again — after a
   refresh, after closing the browser, and after "Reset all settings".

   WHO SEES IT. Only a genuinely new install. HAD_DATA (worked out before any
   migration wrote a key) says whether this browser already had launcher data;
   an existing user is marked done silently and never sees it. A brand-new
   install gets ichl.onboarding.v1.pending, so if its first visit has to skip
   the tour (an invite link, a deep link to a section) it still comes up on
   the next ordinary visit rather than being lost.

   WHAT IT NEVER DOES. Start over an invite link, a hash link to a section, the
   Chat Hub opening, the viewer or Quick Pause — those are left to finish, and
   the tour waits. If storage is blocked it falls back to a session flag, so
   it shows once per session instead of breaking anything.               */
const OB_KEY='onboarding.v1.done',OB_PEND='onboarding.v1.pending';
let obMem=false;
const obDone=()=>obMem||store.get(OB_KEY,false)===true;
function obMark(){obMem=true;store.set(OB_KEY,true);try{localStorage.removeItem('ichl.'+OB_PEND)}catch(_){}delete mem[OB_PEND]}
(function obInit(){
  if(obDone())return;
  if(!HAD_DATA)store.set(OB_PEND,true);
  else if(store.get(OB_PEND,false)!==true)obMark();
})();

const OB_ALL=[
  {kind:'welcome'},
  {vo:'dock',ic:'menu',t:'Find your way around',sel:['#mtabs'],
   d:'This is the dock. <b>Home</b> is your dashboard, <b>Games</b> holds every game, app and hub, <b>Proxies</b> opens blocked sites, <b>Favorites</b> keeps what you’ve pinned, and <b>Settings</b> is where you make it yours. Keys <kbd>1</kbd>–<kbd>5</kbd> jump between them.'},
  {vo:'home',ic:'home',t:'Your Home dashboard',go:'home',sel:['#s-home .feat'],
   d:'Home greets you and puts the main site front and centre: <b>Launch Chat Hub</b> opens Sukis Chat Hub. Right below it is <b>Halcyon</b>, a whole desktop in your browser, then your favorites, the things you opened recently, Suki’s games and a few at-a-glance tiles.'},
  {vo:'games',ic:'apps',t:'Games and hubs',sel:['#mtabs [data-s="lib"]'],
   d:'The full library. Filter by Apps, Hubs or Links, sort A–Z or favorites first, and switch between Cards, List and Tiles. Tap a card to open it, or its <b>New tab</b> button to open it in a separate tab.'},
  {vo:'search',ic:'search',t:'Search everything',sel:['#sbarTop'],
   d:'Type part of a name to find any game, app, hub, link or proxy instantly — each result says what it is. Press <kbd>/</kbd> from anywhere to jump here, the arrow keys to move and <kbd>Enter</kbd> to open.'},
  {vo:'proxies',ic:'globe',t:'Proxies',sel:['#mtabs [data-s="px"]'],
   d:'Web proxies for opening sites that are blocked on your network. Every one belongs to its original creators.'},
  {vo:'favorites',ic:'heart',t:'Favorites',sel:['#mtabs [data-s="favs"]'],
   d:'Tap the <b>heart</b> on any card to save it here. Favorites also show up on Home, and they stay saved in this browser.'},
  {vo:'music',ic:'music',t:'Holiday music',sel:['#hmBtn'],when:()=>hmAvail(),
   d:'While a holiday with music is on, this button controls it: <b>switch songs</b>, pick one from the list, shuffle, change the volume or <b>turn it off</b>. It fades out when you leave the tab or open a game.'},
  {vo:'settings',ic:'cog',t:'Make it yours',sel:['#mtabs [data-s="set"]','#btnSet'],
   d:'Settings has themes (including optional automatic holiday themes), effects, how apps open and the launch delay, Quick Pause, your tab name and icon, the clock and more.'},
  {kind:'finish',vo:'finish'}
];
/* 3.4: steps with when() only appear while they apply (the music step needs a holiday with music) */
let OB_STEPS=OB_ALL,OB_N=OB_ALL.filter(s=>!s.kind).length;
function obSteps(){
  const st=OB_ALL.filter(s=>!s.when||s.when()),n=st.filter(s=>!s.kind).length;
  if(OB.el&&n!==OB_N){OB.el.remove();OB.el=null}
  OB_STEPS=st;OB_N=n;
}
const OB={el:null,i:0,ret:null,from:null,raf:0,replay:false,openedDrawer:false};

function obVisible(el){
  if(!el||!el.isConnected)return null;
  const r=el.getBoundingClientRect();
  if(r.width<4||r.height<4)return null;
  const vw=document.documentElement.clientWidth,vh=document.documentElement.clientHeight;
  if(r.right<=2||r.left>=vw-2||r.bottom<=0||r.top>=vh+4000)return null;
  const cs=getComputedStyle(el);if(cs.visibility==='hidden'||cs.display==='none')return null;
  return r;
}
function obTarget(st){
  for(const s of st.sel||[]){const e=$(s);if(obVisible(e))return e}
  return null;
}
function obBuild(){
  if(OB.el)return OB.el;
  const el=document.createElement('div');
  el.className='ob';el.id='ob';
  el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
  el.setAttribute('aria-labelledby','obT');el.setAttribute('aria-describedby','obD');
  el.innerHTML='<div class="ob-scrim"></div><div class="ob-spot" aria-hidden="true"></div>'
    +'<div class="ob-card" tabindex="-1">'
      +'<div class="ob-top"><span class="ob-step" id="obStep"></span><span class="ob-dots" id="obDots">'+Array.from({length:OB_N},()=>'<i></i>').join('')+'</span><button class="ob-vo" id="obVo" type="button"></button></div>'
      +'<div class="ob-hero" id="obHero"></div>'
      +'<div class="ob-ic" id="obIc" aria-hidden="true"></div>'
      +'<h3 id="obT"></h3><p id="obD"></p>'
      +'<div class="ob-act"><button class="ob-skip" id="obSkip" type="button">Skip tour</button><span class="ob-sp"></span>'
        +'<button class="btn ghost sm" id="obBack" type="button">'+svgi('chevr')+'<span>Back</span></button>'
        +'<button class="btn pri sm" id="obNext" type="button"><span>Next</span>'+svgi('arrow')+'</button></div>'
    +'</div>';
  document.body.appendChild(el);
  const vo=$('#obVo',el),voUi=()=>{const on=obVoOn();vo.innerHTML=svgi(on?'hmVol':'hmMute');vo.title=on?'Mute the voice':'Turn the voice on';vo.setAttribute('aria-label',vo.title)};
  voUi();vo.onclick=()=>{store.set('ob.voice',!obVoOn());voUi();obSay(OB_STEPS[OB.i].vo)};
  $('#obSkip',el).onclick=()=>obEnd(true);
  $('#obBack',el).onclick=()=>obShow(OB.i-1,-1);
  $('#obNext',el).onclick=()=>{OB.i>=OB_STEPS.length-1?obEnd(false):obShow(OB.i+1,1)};
  /* clicks on the dimmed page do nothing but nudge the card, so a stray tap
     can neither lose the tour nor launch something behind it */
  el.addEventListener('click',e=>{if(!e.target.closest('.ob-card')){const c=$('.ob-card',el);c.classList.remove('nudge');void c.offsetWidth;c.classList.add('nudge')}});
  return OB.el=el;
}
function obStart(replay){
  if(OB.el&&OB.el.classList.contains('on'))return;
  ddClose(true);searchClose();closeDrawer();
  if(V.classList.contains('show'))viewerClose();
  OB.replay=!!replay;OB.ret=at;OB.from=document.activeElement;
  obSteps();
  const el=obBuild();
  el.hidden=false;
  ROOT.classList.add('ob-open');
  requestAnimationFrame(()=>el.classList.add('on'));
  addEventListener('keydown',obKey,true);
  addEventListener('resize',obReflow,{passive:true});
  addEventListener('scroll',obReflow,{passive:true,capture:true});
  obShow(0,1);
}
function obEnd(skipped){
  if(!OB.el)return;
  obHush();obMark();
  const el=OB.el;
  removeEventListener('keydown',obKey,true);
  removeEventListener('resize',obReflow);
  removeEventListener('scroll',obReflow,{capture:true});
  if(OB.openedDrawer){closeDrawer();OB.openedDrawer=false}
  el.classList.remove('on');ROOT.classList.remove('ob-open');
  setTimeout(()=>{el.hidden=true},effects()==='off'?0:260);
  /* a replay hands you back where you started; a first visit ends on Home */
  const back=OB.replay&&OB.ret?OB.ret:'home';
  if(at!==back)go(back);
  if(OB.replay&&back==='set'){setTimeout(()=>{try{showCat(setCat)}catch(_){}},0)}
  try{if(OB.from&&OB.from.focus&&OB.from.isConnected)OB.from.focus({preventScroll:true})}catch(_){}
  try{wnAuto(1400)}catch(_){}            /* 3.2: the update log comes right after a first tour */
  toast(skipped?'Tutorial skipped — replay it any time in Settings':'You’re all set. Have fun!');
}
function obShow(i,dir){
  const el=OB.el;if(!el)return;
  i=Math.max(0,Math.min(OB_STEPS.length-1,i));
  OB.i=i;
  const st=OB_STEPS[i],card=$('.ob-card',el);
  const special=!!st.kind;
  obSay(st.vo);
  el.classList.toggle('center',special);
  el.dataset.kind=st.kind||'step';
  /* content */
  const n=OB_STEPS.slice(0,i).filter(s=>!s.kind).length+(special?0:1);
  setT('obStep',special?'':'Step '+n+' of '+OB_N);
  $$('#obDots i',el).forEach((d,k)=>{d.className=k<n-1?'done':k===n-1&&!special?'cur':''});
  const hero=$('#obHero',el),ic=$('#obIc',el);
  if(st.kind==='welcome'){
    hero.innerHTML='<span class="ob-logo">'+ichMark({label:'Sukis Chat Hub'})+'</span>';
    ic.innerHTML='';
    $('#obT',el).textContent='Welcome to Sukis Cove';
    $('#obD',el).innerHTML='<span class="ob-sub">Your games, hubs, proxies, and favorite tools — all in one place.</span>'
      +'Everything here is unlocked and opens straight from the launcher, no sign-in needed. Take a 30-second tour to see where things are.';
  }else if(st.kind==='finish'){
    hero.innerHTML='<span class="ob-logo done">'+svgi('check')+'</span>';
    ic.innerHTML='';
    $('#obT',el).textContent='You’re all set!';
    $('#obD',el).innerHTML='That’s the tour. Launch the Chat Hub, open a game, or make the launcher yours in Settings. You can replay this any time from <b>Settings → Personalization</b>.';
  }else{
    hero.innerHTML='';
    ic.innerHTML=svgi(st.ic);
    $('#obT',el).textContent=st.t;
    $('#obD',el).innerHTML=st.d;
  }
  const back=$('#obBack',el),next=$('#obNext',el),skip=$('#obSkip',el);
  back.hidden=i===0;
  skip.hidden=st.kind==='finish';
  skip.textContent=st.kind==='welcome'?'Skip tutorial':'Skip tour';
  $('span',next).textContent=st.kind==='welcome'?'Get started':st.kind==='finish'?'Finish':(i===OB_STEPS.length-2?'Done':'Next');
  /* the card re-enters from the direction of travel */
  card.style.setProperty('--obd',dir<0?-1:1);
  card.classList.remove('swap');void card.offsetWidth;card.classList.add('swap');
  /* navigate if the step lives in a section, then find and frame the target */
  if(st.go&&at!==st.go){go(st.go)}
  if(special){obPlace(null);setTimeout(()=>{try{next.focus({preventScroll:true})}catch(_){}},30);return}
  const after=()=>{
    let t=obTarget(st);
    if(!t&&(st.sel||[]).some(s=>s.indexOf('#nav')===0)&&innerWidth<=1000&&!ROOT.classList.contains('drawer')){
      toggleDrawer(true);OB.openedDrawer=true;
      setTimeout(()=>{if(OB.i===i)obFrame(st)},400);return;
    }
    if(OB.openedDrawer&&t&&!t.closest('#nav')){closeDrawer();OB.openedDrawer=false}
    obFrame(st);
  };
  requestAnimationFrame(after);
  setTimeout(()=>{try{next.focus({preventScroll:true})}catch(_){}},30);
}
function obFrame(st){
  const t=obTarget(st);
  if(!t){obPlace(null);return}               /* never spotlight something that isn't there */
  const r=t.getBoundingClientRect(),vh=document.documentElement.clientHeight;
  /* bring it on screen first if it is off it (fixed things never need it) */
  if(r.top<70||r.bottom>vh-90){
    try{t.scrollIntoView({block:'center',behavior:'instant'})}catch(_){t.scrollIntoView()}
  }
  requestAnimationFrame(()=>obPlace(t));
}
function obReflow(){
  if(OB.raf)return;
  OB.raf=requestAnimationFrame(()=>{OB.raf=0;const st=OB_STEPS[OB.i];if(!st||st.kind)obPlace(null);else obPlace(obTarget(st))});
}
function obPlace(t){
  const el=OB.el;if(!el)return;
  const spot=$('.ob-spot',el),card=$('.ob-card',el);
  const vw=document.documentElement.clientWidth,vh=document.documentElement.clientHeight,M=12;
  card.classList.remove('sheet','top');
  if(!t){
    spot.classList.remove('on');
    card.style.left='';card.style.top='';card.style.bottom='';card.style.right='';
    el.classList.add('center');
    return;
  }
  el.classList.remove('center');
  const r=t.getBoundingClientRect(),pad=t.closest('#mtabs')?4:8;
  const sx=Math.max(4,r.left-pad),sy=Math.max(4,r.top-pad);
  const sw=Math.min(vw-8,r.right+pad)-sx,sh=Math.min(vh-8,r.bottom+pad)-sy;
  spot.style.transform='translate3d('+sx.toFixed(1)+'px,'+sy.toFixed(1)+'px,0)';
  spot.style.width=Math.max(8,sw).toFixed(1)+'px';spot.style.height=Math.max(8,sh).toFixed(1)+'px';
  spot.classList.add('on');
  /* phones: a bottom sheet, moved to the top if the target is down there */
  if(vw<=640){
    card.classList.add('sheet');
    const low=r.top+r.height/2>vh*.5;
    card.classList.toggle('top',low);
    card.style.left='';card.style.right='';card.style.top='';card.style.bottom='';
    return;
  }
  const cw=card.offsetWidth||360,ch=card.offsetHeight||220,G=16;
  let x,y;
  const room={right:vw-r.right-G-M,left:r.left-G-M,below:vh-r.bottom-G-M,above:r.top-G-M};
  if(room.right>=cw&&r.height<vh*.7){x=r.right+G;y=r.top+r.height/2-ch/2}
  else if(room.below>=ch){y=r.bottom+G;x=r.left+r.width/2-cw/2}
  else if(room.above>=ch){y=r.top-G-ch;x=r.left+r.width/2-cw/2}
  else if(room.left>=cw){x=r.left-G-cw;y=r.top+r.height/2-ch/2}
  else{x=vw-cw-M;y=vh-ch-M}               /* nowhere beside it: tuck into a corner */
  x=Math.max(M,Math.min(vw-cw-M,x));y=Math.max(M,Math.min(vh-ch-M,y));
  card.style.left=Math.round(x)+'px';card.style.top=Math.round(y)+'px';card.style.right='auto';card.style.bottom='auto';
}
function obKey(e){
  if(!OB.el||!OB.el.classList.contains('on'))return;
  if($('#qpause').classList.contains('on'))return;   /* Quick Pause is on top; let it have its keys */
  const k=e.key;
  if(k==='Escape'){e.preventDefault();e.stopImmediatePropagation();obEnd(true);return}
  if(k==='ArrowRight'){e.preventDefault();e.stopImmediatePropagation();OB.i>=OB_STEPS.length-1?obEnd(false):obShow(OB.i+1,1);return}
  if(k==='ArrowLeft'){e.preventDefault();e.stopImmediatePropagation();if(OB.i>0)obShow(OB.i-1,-1);return}
  if(k==='Tab'){
    /* keep focus inside the card */
    const f=$$('.ob-card button:not([hidden])',OB.el);if(!f.length)return;
    const i=f.indexOf(document.activeElement);
    e.preventDefault();e.stopImmediatePropagation();
    const n=e.shiftKey?(i<=0?f.length-1:i-1):(i<0||i>=f.length-1?0:i+1);
    f[n].focus();return;
  }
  if(k==='Enter'||k===' '||k==='Spacebar'){
    if(!document.activeElement||!OB.el.contains(document.activeElement)){e.preventDefault();e.stopImmediatePropagation();$('#obNext',OB.el).click()}
    else e.stopImmediatePropagation();     /* the focused button does its own thing */
    return;
  }
  /* every other launcher shortcut (/, 1–5, T…) waits until the tour is over */
  e.stopImmediatePropagation();
}
function obAuto(){
  if(obDone())return;
  if(PENDING_INVITE||ROOT.classList.contains('app-open'))return;
  const h=(location.hash||'').slice(1);
  if(h&&h!=='home')return;                   /* a deep link: wait for an ordinary visit */
  setTimeout(()=>{
    if(obDone()||launching||V.classList.contains('show')||$('#qpause').classList.contains('on')||$$('.modal-bg.show').length)return;
    obStart(false);
  },420);
}

