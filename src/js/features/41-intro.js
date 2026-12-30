/* ===================== THE INTRO =====================
   A short film the first time the launcher is opened. It plays once per browser, after the loading screen, and only where
   the launcher is going to stay: in about:blank, or on the normal page when "Move to about:blank on first click" is off
   (otherwise the first click would throw the film away). Settings > Personalization and Search can play it again.

   FILES   bg/intro.mp4 (1080p) and bg/intro-small.mp4 (768p, for Chromebooks), music/cove/dive.mp3 and rise.mp3.
   SOUND   Browsers only allow it after a click. If this tab hasn't had one, a "Dive in" screen asks for it.
   THE END The film finishes on the same frame of the same ocean video the Ocean theme uses. Light gathers where the icon went
           under, the water bursts open there, and the launcher is thrown out of it.
   SKIP    From INTRO.skip seconds on. A wave takes the film down, then you rush up through the water and break the surface
           into the launcher.
   Both are one shader (inWipe). It never needs the film's picture, so it works from a downloaded copy too (browsers don't let
   a page read a video opened from disk). Without WebGL, or with effects off, it is a plain fade.

   Raise INTRO_V to show a new film to everybody again. */
const INTRO_V=1,INTRO_KEY='intro.v';
/* raise v whenever the video files are replaced, so nobody keeps an old copy */
const INTRO={v:3,big:'bg/intro.mp4',small:'bg/intro-small.mp4',len:34.7,ring:33.3,sea:5,skip:5};
/* when the surface breaks, and how long the whole thing takes, in seconds */
const INX={wave:{hit:1.5,len:2.7},ring:{hit:.8,len:2.2}};
const IN={el:null,v:null,on:false,ended:false,next:null,replay:false};
const introSeen=()=>+store.get(INTRO_KEY,0)>=INTRO_V;
const introSmall=()=>{
  const c=navigator.connection||{};
  /* by the screen, never the window: a tab that is still opening says its window is 0 wide */
  return /CrOS/.test(navigator.userAgent)||(screen.width>0&&screen.width*Math.min(devicePixelRatio||1,2)<=1440)||(navigator.deviceMemory||8)<4||c.saveData===true;
};
function introWanted(){
  if(introSeen()||PENDING_INVITE||effects()==='off')return false;
  if(!inBlank()&&blankClickOn())return false;
  const h=(location.hash||'').slice(1);if(h&&h!=='home')return false;
  return at==='home';
}
/* boot calls this when everything is ready. The loading screen stays up until the film can start */
function introGate(bootOut,next){
  if(!introWanted()){if(openWanted())openStart(openKind(),bootOut,next);else{opDone();bootOut();next()}return}
  opDone();
  introRun({bootOut,next});
}
function introReplay(){if(!IN.on)introRun({replay:true})}

/* the site's own copy streams. From GitHub the file has no video type, so it is downloaded first and labelled here */
async function introSrc(v,file,alive,prog){
  file+='?v='+INTRO.v;
  const local=HM_LOCAL(file);
  const ok=src=>new Promise(res=>{
    const end=r=>{v.removeEventListener('canplaythrough',y);v.removeEventListener('error',n);clearTimeout(t);res(r)},y=()=>end(true),n=()=>end(false),t=setTimeout(()=>end(v.readyState>=3),20000);
    v.addEventListener('canplaythrough',y);v.addEventListener('error',n);v.src=src;v.load();
  });
  if(local&&await ok(local))return true;
  for(const u of ['https://raw.githubusercontent.com/'+HM_REPO+'/'+HM_BR+'/'+file]){
    if(!alive())return false;
    try{
      const r=await fetch(u);if(!r.ok)continue;
      const all=+r.headers.get('content-length')||0,rd=r.body.getReader(),bits=[];let got=0;
      for(;;){const {done,value}=await rd.read();if(done)break;if(!alive()){rd.cancel();return false}bits.push(value);got+=value.length;if(all)prog(got/all)}
      IN.url=URL.createObjectURL(new Blob(bits,{type:'video/mp4'}));
      if(await ok(IN.url))return true;
    }catch(_){}
  }
  return false;
}
/* may this tab make sound yet? */
function introSoundOk(){
  try{if(navigator.userActivation&&navigator.userActivation.hasBeenActive)return true}catch(_){}
  try{const A=window.AudioContext||window.webkitAudioContext,a=new A(),r=a.state==='running';a.close();return r}catch(_){return false}
}
function introRun(o){
  if(IN.on)return;
  const el=document.createElement('div');
  Object.assign(IN,{el,on:true,ended:false,replay:!!o.replay,next:o.next||null,url:null,started:false,hold:false,muted:false});
  el.id='intro';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Intro video');el.tabIndex=-1;
  const word='Sukis Cove'.toUpperCase();
  el.innerHTML='<div class="in-sea"></div><video class="in-v" playsinline preload="auto"></video>'
   +'<div class="in-gate"><div class="in-gate-in"><h2 aria-label="Sukis Cove"><span>'+word+'</span><canvas class="in-ref" aria-hidden="true"></canvas></h2>'
     +'<p class="in-what">Unblocked games, apps and chat, all in one spot.</p><button class="in-dive" type="button"><i></i><span>Dive in</span></button><p>'+svgi('hmVol')+'Best with sound</p></div></div>'
   +'<div class="in-shade"></div><div class="in-bar">'
     +'<div class="in-vol"><input type="range" min="0" max="100" step="1" aria-label="Volume" tabindex="-1"><button class="in-mute" type="button" aria-label="Mute" tabindex="-1"><s></s><s></s><s></s><s></s></button></div>'
     +'<button class="in-skip" type="button" tabindex="-1" aria-label="Skip intro"><span class="in-sk">SKIP<b aria-hidden="true">SKIP</b></span><svg class="in-ar" viewBox="0 0 34 22" aria-hidden="true"><path d="M3 3l9 8-9 8"/><path d="M14 3l9 8-9 8"/></svg></button></div>';
  $('.in-sea',el).style.backgroundImage='url('+window.__BGPOSTERS.ocean+')';
  /* on the Ocean theme the live water behind it is the backdrop */
  if(curKey==='ocean'&&scMoves())el.classList.add('own');
  document.body.appendChild(el);
  ROOT.classList.add('intro-on');
  const v=IN.v=$('.in-v',el),fit=()=>{if(!innerWidth||!innerHeight)return;const r=innerWidth/innerHeight;el.classList.toggle('letter',r<1.45||r>2.3)};
  fit();addEventListener('resize',IN.fit=fit,{passive:true});
  addEventListener('keydown',introKey,true);document.addEventListener('visibilitychange',introHold);
  IN.mo=new MutationObserver(introHold);IN.mo.observe(ROOT,{attributes:true,attributeFilter:['class']});
  try{hmSync()}catch(_){}
  try{seaHush(true)}catch(_){}
  let out=o.bootOut,asked=false;
  const bootOut=()=>{if(out){const f=out;out=null;f()}};
  const msg=$('#bootMsg');
  const ready=introSrc(v,introSmall()?INTRO.small:INTRO.big,()=>IN.el===el&&!IN.ended,p=>{el.style.setProperty('--in-p',p.toFixed(3))});
  /* blocked here (some schools do): no point in asking. After three visits like that it stops trying */
  ready.then(ok=>{if(ok||IN.el!==el||IN.ended||IN.replay)return;const n=+store.get('intro.miss',0)+1;store.set('intro.miss',n);if(n>=3)store.set(INTRO_KEY,INTRO_V);if(asked&&!el.classList.contains('wait'))introEnd('fade')});
  const start=async()=>{
    if(IN.el!==el||IN.ended||IN.started)return;
    IN.started=true;v.currentTime=0;v.volume=IN.vol;v.muted=IN.muted;
    try{await v.play()}catch(_){IN.started=false;if(IN.el===el&&!IN.ended)gate();return}
    bootOut();el.classList.remove('gate','wait');el.classList.add('play');setTimeout(()=>{if(IN.el===el&&!IN.ended)ROOT.classList.add('intro-film')},1000);
    if(!IN.replay)store.set(INTRO_KEY,INTRO_V);
    try{el.focus({preventScroll:true})}catch(_){}
    introWatch();introHold();IN.wake();
  };
  const gate=()=>{
    asked=true;bootOut();el.classList.add('gate');introMirror(el);
    const b=$('.in-dive',el);setTimeout(()=>{try{b.focus({preventScroll:true})}catch(_){}},400);
    b.onclick=()=>{
      if(el.classList.contains('wait'))return;
      el.classList.add('wait');
      /* a connection too slow for it: open the launcher, and try again next time */
      setTimeout(()=>{if(IN.el===el&&!IN.started&&!IN.ended){toast('The intro is taking too long. It’ll be back next time.','err');introEnd('fade')}},25000);
      /* the click itself unlocks the sound, even if the film is still on its way */
      if(v.readyState<3){v.muted=true;v.play().then(()=>{if(!IN.started){v.pause();v.muted=false}}).catch(()=>{})}
      ready.then(ok=>{if(IN.el!==el||IN.ended)return;if(ok)start();else{toast('The intro couldn’t load. You can watch it later in Settings.','err');introEnd('fade')}});
    };
  };
  if(o.replay||introSoundOk()){
    if(o.replay)el.classList.add('veil');
    if(msg)msg.textContent='Letting the water in…';
    /* never keep anyone waiting on a slow connection: after a while the launcher just opens, and the film gets another chance next time */
    const late=setTimeout(()=>{if(IN.el===el&&!IN.started&&!asked){if(o.replay)toast('The intro is still loading. Give it another try in a bit.','err');introEnd('fade');bootOut()}},o.replay?25000:9000);
    ready.then(ok=>{clearTimeout(late);if(IN.el!==el||IN.ended)return;if(ok)start();else{if(o.replay)toast('The intro couldn’t load right now.','err');introEnd('fade');bootOut()}});
  }else gate();
  $('.in-skip',el).onclick=()=>introSkip();
  /* volume: the bars mute, the slider sits beside them. Remembered for next time */
  const rg=$('.in-vol input',el),mt=$('.in-mute',el);
  IN.vol=Math.min(1,Math.max(0,+store.get('intro.vol',1)||0))||1;
  const volUi=()=>{const x=IN.muted?0:IN.vol;rg.value=Math.round(x*100);rg.style.setProperty('--v',x);mt.style.setProperty('--v',x);el.classList.toggle('muted',!x);mt.setAttribute('aria-label',x?'Mute':'Unmute')};
  rg.oninput=()=>{const x=rg.value/100;IN.muted=!x;if(x){IN.vol=x;store.set('intro.vol',x)}v.muted=IN.muted;v.volume=IN.vol;volUi()};
  mt.onclick=()=>{IN.muted=!IN.muted;v.muted=IN.muted;volUi()};volUi();
  /* the pointer goes away after a second of holding still */
  let still=0;const wake=()=>{el.classList.remove('idle');clearTimeout(still);still=setTimeout(()=>{if(IN.el===el&&el.classList.contains('play')&&!$('.in-bar',el).matches(':hover,:focus-within:has(:focus-visible)'))el.classList.add('idle')},1000)};
  let mx=-1,my=-1;el.addEventListener('pointermove',e=>{if(e.clientX===mx&&e.clientY===my)return;mx=e.clientX;my=e.clientY;wake()},{passive:true});
  el.addEventListener('pointerdown',wake,{passive:true});IN.wake=wake;
  inSound('dive');inSound('rise');
}
/* the name's reflection on the "Dive in" screen: the letters upside down, one line of pixels at a time, each line pushed sideways
   a little by the waves. Lines further down sway more and fade out */
async function introMirror(el){
  const cv=$('.in-ref',el),w=$('h2>span',el),word=w.textContent;let W=0,H=0,off=null,k=1,m=0;
  try{await document.fonts.load('800 80px Cove',word)}catch(_){}
  const make=()=>{
    const fs=parseFloat(getComputedStyle(w).fontSize);k=Math.min(2,devicePixelRatio||1);m=Math.ceil(26*k);
    W=Math.ceil(w.offsetWidth*k)+m*2;H=Math.ceil(fs*.5*k);if(!w.offsetWidth)return;
    cv.width=W;cv.height=H;cv.style.width=W/k+'px';cv.style.height=H/k+'px';
    off=document.createElement('canvas');off.width=W;off.height=H;const c=off.getContext('2d');
    c.translate(W/2,0);c.scale(1,-1);c.font='800 '+fs*k+'px Cove';try{c.letterSpacing=getComputedStyle(w).letterSpacing}catch(_){}
    if(c.letterSpacing)c.letterSpacing=parseFloat(getComputedStyle(w).letterSpacing)*k+'px';
    c.textAlign='center';c.textBaseline='alphabetic';const g=c.createLinearGradient(0,0,0,-H);g.addColorStop(0,'#ffc2cb');g.addColorStop(1,'#fff');c.fillStyle=g;c.fillText(word,0,0);
  };
  let iw=0;
  const f=t=>{
    if(IN.el!==el||IN.started||IN.ended)return;requestAnimationFrame(f);
    if(iw!==innerWidth){iw=innerWidth;make()}
    if(!off)return;const c=cv.getContext('2d'),s=t/1000;c.clearRect(0,0,W,H);
    for(let y=0;y<H;y++){
      const q=y/H,u=y/k;c.globalAlpha=.62*Math.pow(1-q,1.35);
      const dx=(Math.sin(u*.17-s*2.5)*(.6+q*4.6)+Math.sin(u*.071+s*1.45)*q*5.5+Math.sin(u*.33-s*3.6)*q*1.6)*k;
      c.drawImage(off,0,y,W,1,dx,y,W,1.35);
    }
  };
  requestAnimationFrame(f);
}
/* follows the film: the buttons, the sea behind it, and the end */
function introWatch(){
  const el=IN.el,v=IN.v;let step=0;
  const f=()=>{
    if(IN.el!==el||IN.ended)return;
    const t=v.currentTime;
    if(t>=INTRO.skip&&!el.classList.contains('can')){el.classList.add('can');$$('.in-bar button,.in-bar input',el).forEach(b=>b.tabIndex=0)}
    /* everything the ending needs is made ready early, one thing at a time, so nothing has to stop and think when it comes */
    if(step===0&&t>1.6){step=1;introSea()}
    else if(step===1&&t>2.4){step=2;inPrep()}
    else if(step===2&&t>4){step=3;inWarm()}
    if(t>=INTRO.ring||v.ended){introEnd('ring');return}
    IN.raf=requestAnimationFrame(f);
  };
  IN.raf=requestAnimationFrame(f);
  v.onerror=()=>introEnd('fade');
}
/* The launcher's own ocean waits, paused, on the picture the film will be at when the water bursts open. introEnd starts it there */
const INSEA=.35;
function introSea(){
  try{const s=SC.vid;if(curKey!=='ocean'||!s||!scMoves()||!isFinite(s.duration))return;
    s.pause();s.playbackRate=1;s.currentTime=(INTRO.sea+INTRO.ring+INX.ring.hit-INSEA)%s.duration}catch(_){}
}
/* a hidden tab, Quick Pause and the cloak all hold the film */
function introHold(){
  const v=IN.v;if(!v||!IN.on||!IN.started||IN.ended)return;
  const h=document.hidden||ROOT.classList.contains('covered');if(h===IN.hold)return;
  IN.hold=h;if(h)v.pause();else v.play().catch(()=>{});
}
function introSkip(){if(IN.on&&!IN.ended&&IN.el.classList.contains('can'))introEnd('wave')}
function introKey(e){
  if(!IN.on||CK.on||$('#qpause').classList.contains('on'))return;
  if(e.key.toLowerCase()===pauseKey())return;                        /* the hide shortcut always works */
  if(e.key==='Escape'){if(IN.el.classList.contains('gate')){store.set(INTRO_KEY,INTRO_V);introEnd('wave')}else introSkip();e.preventDefault();e.stopImmediatePropagation();return}
  if(e.key==='Tab'){
    const f=$$('button,input',IN.el).filter(b=>b.offsetWidth&&b.tabIndex===0&&getComputedStyle(b).visibility!=='hidden');e.preventDefault();e.stopImmediatePropagation();
    if(f.length){const i=f.indexOf(document.activeElement);f[(i+(e.shiftKey?f.length-1:1))%f.length].focus()}return;
  }
  if(document.activeElement&&document.activeElement.tagName==='INPUT'&&/^(Arrow|Home|End|Page)/.test(e.key)){e.stopImmediatePropagation();return}
  if((e.key==='Enter'||e.key===' ')&&document.activeElement&&IN.el.contains(document.activeElement)&&document.activeElement.tagName==='BUTTON'){e.stopImmediatePropagation();return}
  if(!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();e.stopImmediatePropagation()}
}
/* ---------- the way out ---------- */
function introEnd(how){
  if(!IN.on||IN.ended)return;
  IN.ended=true;cancelAnimationFrame(IN.raf);
  const el=IN.el,v=IN.v,film=el.classList.contains('play')&&v.readyState>1,loud=!IN.muted&&(film||how==='ring');
  if(effects()==='off')how='fade';
  el.classList.remove('idle');el.classList.add('out');
  const X=INX[how],wake=()=>ROOT.classList.remove('intro-film');
  if(!X||!inWipe(how,X)){
    wake();
    introFadeSound(v,.6);el.animate([{opacity:1},{opacity:0}],{duration:600,easing:'ease',fill:'forwards'});introRise('fade');setTimeout(introDone,650);return;
  }
  if(loud)inPlay(how==='wave'?'dive':'rise',IN.vol);
  const gone=()=>{el.classList.add('wiped')};
  if(how==='wave'){
    introFadeSound(v,.8);
    /* the film is dragged down with the wave */
    [v,$('.in-gate',el)].forEach(e=>e.animate([{transform:'none'},{transform:'translateY(2%) scale(1.05) rotate(-.6deg)',offset:.45},{transform:'translateY(9%) scale(1.22) rotate(2.2deg)'}],{duration:900,easing:'cubic-bezier(.5,0,.9,.6)',fill:'forwards'}));
    setTimeout(gone,1000);setTimeout(wake,1080);
  }else{
    /* the film keeps playing under the light and hands over inside the flash */
    setTimeout(wake,(X.hit-INSEA)*1000);
    v.animate([{opacity:1},{opacity:0}],{duration:170,delay:X.hit*1000-40,easing:'ease',fill:'forwards'});
    $('.in-sea',el).animate([{opacity:getComputedStyle($('.in-sea',el)).opacity},{opacity:0}],{duration:170,delay:X.hit*1000-40,fill:'forwards'});setTimeout(gone,X.hit*1000+200);
  }
  setTimeout(()=>{if(IN.el===el)introRise(how)},X.hit*1000);
  setTimeout(introDone,X.len*1000+80);
}
function introDone(){
  if(!IN.on)return;
  const el=IN.el,v=IN.v,next=IN.next;
  IN.on=false;IN.el=IN.v=null;IN.next=null;
  removeEventListener('resize',IN.fit);removeEventListener('keydown',introKey,true);document.removeEventListener('visibilitychange',introHold);IN.mo.disconnect();
  try{v.onerror=null;v.pause();v.removeAttribute('src');v.load()}catch(_){}
  if(IN.url)URL.revokeObjectURL(IN.url);
  inFree();
  el.remove();ROOT.classList.remove('intro-on','intro-film');
  try{hmSync()}catch(_){}
  try{seaHush(false)}catch(_){}
  if(next)next();
}
function introFadeSound(v,s){
  const a=v.volume,t0=performance.now(),f=()=>{const k=Math.min(1,(performance.now()-t0)/1000/s);try{v.volume=a*(1-k)*(1-k)}catch(_){}if(k<1&&IN.on)setTimeout(f,30)};f();
}
/* the two sounds: music/cove/dive.mp3 (skip) and rise.mp3 (the end). Loaded while the film plays, so they land on time */
const inSnd={};
function inSound(n){
  if(inSnd[n])return inSnd[n];
  const a=inSnd[n]=new Audio(),l=scUrls('music/cove/'+n+'.mp3');let i=0;a.preload='auto';a.onerror=()=>{if(++i<l.length)a.src=l[i]};a.src=l[0];return a;
}
function inPlay(n,vol){try{const a=inSound(n);a.volume=.8*vol;a.currentTime=0;a.play().catch(()=>{})}catch(_){}}
/* a spring that shoots past and settles, as a CSS curve */
const inSpring=(()=>{
  const p=[],n=44;for(let i=0;i<=n;i++){const t=i/n;p.push((1-Math.exp(-6.4*t)*Math.cos(10.5*t)).toFixed(4))}p[n]='1';
  const s='linear('+p.join(',')+')';try{return CSS.supports('transition-timing-function',s)?s:'cubic-bezier(.18,1.5,.36,1)'}catch(_){return 'cubic-bezier(.18,1.5,.36,1)'}
})();
/* the launcher is thrown out of the water: every piece starts at the place where the surface broke, small and tumbling,
   and flies to where it belongs */
function introRise(how){
  ROOT.classList.remove('intro-on');
  const H=innerHeight,W=innerWidth,z=uiScale(),veil=$('.sc-veil');
  if(veil)veil.animate([{opacity:0},{opacity:1}],{duration:1100,easing:'ease',fill:'backwards'});
  if(how==='fade')return;
  const cx=W/2,cy=H*(how==='ring'?.66:.42),bg=$('#deco');
  /* the whole sea takes the hit */
  if(bg&&how!=='float')bg.animate([{transform:'scale(1.22)'},{transform:'translate(-7px,5px) scale(1.13) rotate(.35deg)',offset:.12},{transform:'translate(6px,-4px) scale(1.09) rotate(-.25deg)',offset:.24},{transform:'translate(-3px,2px) scale(1.05)',offset:.38},{transform:'scale(1)'}],{duration:1500,easing:'cubic-bezier(.2,.7,.2,1)'});
  const home=$$('#s-'+at+' .wrap>*').flatMap(e=>e.classList.contains('hero4')?[...e.children]:e.classList.contains('covers')||e.classList.contains('quick')?[...e.children]:[e]);
  [...home,...$$('#topbar>*:not([hidden])'),$('#mtabs')].forEach((e,i)=>{
    if(!e)return;const r=e.getBoundingClientRect();if(!r.width||r.top>H||r.bottom<0)return;
    if(how==='float'){
      /* the quiet one: up through the last bit of water, lower things first */
      e.animate([{opacity:0,translate:'0 '+(64/z).toFixed(0)+'px'},{opacity:1,offset:.5},{opacity:1,translate:'0 0'}],{duration:1000,delay:40+(1-Math.min(1,Math.max(0,r.top/H)))*330,easing:GLIDE,fill:'backwards'});return;
    }
    const x=r.left+r.width/2,y=r.top+r.height/2,dx=(cx-x)/z,dy=(cy-y)/z,far=Math.min(1,Math.hypot((x-cx)/W,(y-cy)/H)*1.4),side=(x-cx)/W,wait=30+far*230+(i%3)*28;
    const o={duration:1150,delay:wait,easing:inSpring,fill:'backwards'};
    if(e.id==='mtabs')e.animate([{translate:dx.toFixed(1)+'px '+dy.toFixed(1)+'px',scale:.12},{translate:'0px 0px',scale:1}],o);
    else e.animate([{transform:'perspective(1100px) translate3d('+dx.toFixed(1)+'px,'+dy.toFixed(1)+'px,-500px) rotateX('+((y-cy)/H*-70-18).toFixed(1)+'deg) rotateY('+(side*70).toFixed(1)+'deg) rotateZ('+(side*-26+(i%2?5:-5)).toFixed(1)+'deg) scale(.16)'},
      {transform:'perspective(1100px) translate3d(0,0,0) rotateX(0deg) rotateY(0deg) rotateZ(0deg) scale(1)'}],o);
    e.animate([{opacity:0},{opacity:1}],{duration:190,delay:wait,fill:'backwards'});
  });
}
/* ---------- the water ----------
   t is in seconds. The picture under the canvas shows through wherever alpha is 0 */
const IN_FS=`precision highp float;
uniform vec2 res;uniform float t,hit,soft;uniform int mode;
float h2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float ridge(float n){return pow(max(0.,1.-abs(2.*n-1.)),6.);}
/* looking up through the water at the light, rushing towards it */
vec3 under(vec2 q,float go){
  float r=length(q)+.001;vec2 dir=q/r;float lr=log(r);
  vec3 c=mix(vec3(.74,.17,.38),vec3(.10,.025,.105),smoothstep(.12,1.05,r));
  float sun=exp(-r*r*(60.-42.*go));
  c+=vec3(1.,.50,.44)*exp(-r*(5.4-2.0*go))*.62+vec3(1.,.90,.66)*sun*.95*soft;
  vec2 fl=dir*2.6+vec2(lr*1.1-t*2.6*(.5+go),lr*.5);
  float ray=smoothstep(.42,.85,fb(dir*3.2+vec2(t*.35,-t*.2)));
  c+=vec3(1.,.56,.58)*ray*exp(-r*1.7)*.36;
  float net=ridge(fb(fl*1.5+fb(fl*2.3)*.8));c+=vec3(1.,.62,.66)*net*(.04+.30*smoothstep(0.,.5,r))*(1.-smoothstep(.75,1.3,r));
  /* long streaks and small bubbles streaming past */
  float A=atan(q.y,q.x)/6.2831853;
  float ss=fract(A*90.),id=floor(A*90.);float st=smoothstep(.5,.0,abs(ss-.5))*step(.70,h2(vec2(id,3.)));
  c+=vec3(1.,.78,.80)*st*pow(max(0.,sin(lr*2.2-t*(9.+6.*h2(vec2(id,9.)))+h2(vec2(id,5.))*6.28)),6.)*smoothstep(.12,.7,r)*.32*go;
  vec2 g=vec2(A*34.,lr*34./6.2831853-t*(2.4+4.*go)),ci=floor(g),cf=fract(g)-.5;ci.x=mod(ci.x,34.);
  float hb=h2(ci),br=.06+.16*fract(hb*17.),bd=length(cf-vec2(.22*(fract(hb*7.)-.5),.22*(fract(hb*13.)-.5)));
  float bub=step(.80,hb)*smoothstep(.10,.3,r);
  c+=bub*(smoothstep(br,br*.72,bd)*.09+smoothstep(.03,.0,abs(bd-br*.86))*.22+smoothstep(br*.4,.0,length(cf-vec2(-.03,-.04)))*.25)*vec3(1.,.82,.84);
  return c;
}
void main(){
  vec2 u=gl_FragCoord.xy/res;u.y=1.-u.y;float asp=res.x/res.y;vec3 c=vec3(0.),add=vec3(0.);float a=0.;   /* add is light: it brightens whatever is behind the canvas */
  float b=t-hit;                                   /* seconds since the surface broke */
  vec2 q=(u-vec2(.5,mode==0?.663:.42))*vec2(asp,1.);float r=length(q);vec2 dir=q/max(r,.001);
  /* how far the hole has opened, with a torn edge */
  float bp=clamp(b/.80,0.,1.),R=(1.-pow(1.-bp,2.6))*(length(vec2(asp*.5,.66))*1.42);
  float edge=(fb(dir*2.1+vec2(b*.9,7.))-.5)*.50+(fb(dir*5.+vec2(r*1.4,b*2.4))-.5)*.10;
  float d=r-R*(1.+edge);
  if(mode==1){
    float go=smoothstep(.55,hit,t);
    c=under(q,go);a=1.;
    /* the wave that takes the film */
    float k=clamp(t/.95,0.,1.);k=k*k*(1.6-.6*k);float x=u.x*asp;
    float line=mix(1.16,-.42,k)+.16*(u.x-.5)*(1.-k)+.040*sin(x*2.1+t*3.4)+.022*sin(x*4.7-t*4.6+1.)+.010*sin(x*10.+t*7.)+(fb(vec2(x*2.6,t*1.6))-.5)*.09;
    float w=u.y-line;
    if(w<.62){
      float dd=max(w,0.),Q=dd/.62,n=fb(vec2(x*2.2,dd*4.4-t*2.6)+fb(vec2(x*3.4,dd*7.-t*2.))*1.5);
      vec3 body=mix(mix(vec3(1.,.55,.60),vec3(.70,.17,.38),smoothstep(0.,.32,Q)),vec3(.20,.05,.18),smoothstep(.25,.95,Q));
      body+=(n-.5)*.26+vec3(1.,.68,.72)*ridge(fb(vec2(x*3.6+n*1.4,dd*6.-t*2.)))*.26*(1.-Q);
      float foam=smoothstep(.030*(.4+n),.0,dd)+smoothstep(.52,.78,fb(vec2(x*8.,dd*17.-t*5.)))*smoothstep(.24,.0,dd)*.85;
      body=mix(body,vec3(1.,.94,.95),clamp(foam,0.,1.)*.9);
      c=mix(body,c,smoothstep(.45,1.,Q));
      a=smoothstep(-.004,.002,w);
      float mist=exp(w*13.)*step(w,0.)*(.35+.65*fb(vec2(x*5.,w*9.+t*3.)));c=mix(vec3(1.,.80,.82),c,a);a=max(a,mist*.5);
    }
  }else{
    /* light gathering under the water where the icon went down, and the rings it makes. h is the distance below the horizon */
    float h=max(.004,u.y-.468),D=.195/h,X=(u.x-.5)*asp/h*.195;vec2 p=vec2(X,(D-1.)*.62);float pr=length(p);
    float g=pow(clamp(t/hit,0.,1.),1.7)*(1.-smoothstep(0.,.28,b)),sea=smoothstep(.468,.49,u.y),ring=0.;
    float sr=length(q*vec2(1.,1.9)),glow=exp(-sr*sr*(46.-34.*g))*g,wide=exp(-sr*sr*5.)*g;
    for(int i=0;i<4;i++){float ti=t-float(i)*.17;if(ti>0.){float dr=pr-ti*1.5;ring+=exp(-dr*dr*260./(1.+ti*6.))*exp(-ti*1.7);}}
    /* light drawn in along the water towards the point, brighter and brighter */
    vec2 pd=p/max(pr,.001);float thr=ridge(fb(pd*3.2+vec2(log(pr+.05)*1.7+t*2.6,t*.4)));
    add+=sea*(vec3(1.,.40,.46)*(wide*.55+glow*.8)+vec3(1.,.86,.66)*glow*glow*1.5+vec3(1.,.56,.60)*thr*g*exp(-sr*sr*4.5)*1.1+vec3(1.,.66,.68)*ring*.55*(1.-smoothstep(.0,.35,b)));
    /* the column: everything goes up at once */
    float up=smoothstep(-.06,.05,b)*(1.-smoothstep(.16,.60,b)),bu=max(0.,b+.06),top=.663-1.05*(1.-exp(-bu*9.));
    float hgt=clamp((.663-u.y)/.663,0.,1.),wd=.030+.10*bu+.16*bu*hgt+.05*smoothstep(.54,.663,u.y);
    float tx=fb(vec2(q.x*13.,u.y*4.+t*15.)),cx=(q.x+(fb(vec2(u.y*4.+t*9.,1.))-.5)*.09)/wd;
    float body=exp(-cx*cx)*smoothstep(top-.03,top+.14+.12*tx,u.y)*smoothstep(.685,.655,u.y)*up;
    add+=vec3(1.,.50,.54)*exp(-cx*cx*.16)*smoothstep(top-.1,top+.3,u.y)*smoothstep(.72,.64,u.y)*up*.55;
    float bo=clamp(body*(.55+1.1*tx),0.,1.);c=mix(vec3(1.,.55,.62),vec3(1.,.95,.90),clamp(tx*1.5+exp(-cx*cx*4.)*.5,0.,1.));a=bo;
  }
  if(b>-.02){
    /* the surface breaks: a wall of water and foam thrown outwards from one point */
    float bb=max(b,0.),die=1.-smoothstep(.62,1.15,bb),wall=.10+.26*bp;
    float n=fb(dir*3.+vec2(r*5.-bb*9.,bb*2.)),m=fb(q*7.-dir*bb*7.);
    vec3 wc=mix(vec3(1.,.62,.66),vec3(.62,.13,.34),smoothstep(0.,wall,d));wc=mix(wc,vec3(.15,.04,.14),smoothstep(wall*.7,wall*2.2,d));
    wc+=(n-.5)*.32+vec3(1.,.70,.74)*ridge(fb(dir*5.+vec2(r*7.-bb*8.,0.)))*.35;
    float foam=smoothstep(.012+.075*n*n,.0,abs(d-.010))+smoothstep(.50,.74,m)*smoothstep(wall*1.1,.0,abs(d));
    wc=mix(wc,vec3(1.,.95,.96),clamp(foam,0.,1.)*.92);
    float w1=smoothstep(-.012,.012,d);
    if(mode==1){c=mix(c,wc,smoothstep(wall*2.6,.0,d)*smoothstep(0.,.08,bb));a*=w1;}
    else{float band=w1*smoothstep(wall*1.5,wall*.35,d)*step(.004,bb)*die;c=mix(c,wc,band);a=max(a*(1.-smoothstep(.0,.3,bb)*(1.-w1)),band);}
    /* threads of foam left hanging inside the hole, sliding away */
    float th=smoothstep(.60,.80,fb(q*5.5-dir*bb*3.4+3.))*smoothstep(-.55,-.02,d)*(1.-w1)*(1.-smoothstep(.10,.75,bb));
    c=mix(c,vec3(1.,.90,.92),th*(1.-w1));a=max(a,th*.75);
    /* two thin shock rings and the flash */
    for(int i=0;i<2;i++){float rr=bb*(2.5-.8*float(i)),x=(r-rr)*(40.-14.*bb),e=exp(-x*x)+.25*exp(-pow(x+3.4,2.)*.5);add+=vec3(1.,.70,.72)*e*(1.-smoothstep(.05,.85,bb))*.42;}
    float fl=exp(-bb*10.)*exp(-r*r*(1.6+5.*bb));add+=vec3(1.,.78,.62)*fl*1.35;
    float dn=1.-smoothstep(.95,1.2,bb);a*=dn;add*=dn;
  }
  a=clamp(a,0.,1.);add*=soft;vec3 o=min(vec3(1.),clamp(c,0.,1.)*a+add);gl_FragColor=vec4(o,a);
}`;
function inFree(){if(IN.gl){const x=IN.gl.g.getExtension('WEBGL_lose_context');if(x)x.loseContext();IN.gl=null}}
/* compiling the shader takes a moment, so it happens during the film (inPrep) and is run once out of sight (inWarm) */
function inPrep(){
  if(IN.gl)return IN.gl;
  const cv=document.createElement('canvas');cv.className='in-w';cv.width=cv.height=16;
  let g=null;try{g=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,powerPreference:'high-performance'})}catch(_){}
  if(!g)return null;
  const pr=g.createProgram(),sh=[[g.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'],[g.FRAGMENT_SHADER,IN_FS]].map(([k,src])=>{const h=g.createShader(k);g.shaderSource(h,src);g.compileShader(h);g.attachShader(pr,h);return h});
  g.linkProgram(pr);return IN.gl={cv,g,pr,sh,U:null};
}
function inReady(){
  const G=inPrep();if(!G||G.U)return G;const {g,pr,sh}=G;
  if(!g.getProgramParameter(pr,g.LINK_STATUS))throw new Error(sh.map(h=>g.getShaderInfoLog(h)).join(' ')||'link');
  g.useProgram(pr);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);
  const l=g.getAttribLocation(pr,'p');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);
  G.U=Object.fromEntries(['t','res','mode','hit','soft'].map(n=>[n,g.getUniformLocation(pr,n)]));return G;
}
function inWarm(){
  try{const G=inReady();if(!G)return;const {g,U}=G;g.viewport(0,0,16,16);g.uniform2f(U.res,16,16);
    [[1,1.5],[0,.8]].forEach(([m,h])=>{g.uniform1i(U.mode,m);g.uniform1f(U.hit,h);g.uniform1f(U.t,h+.2);g.drawArrays(g.TRIANGLES,0,3)});g.flush()}catch(_){}
}
/* X: hit and len as in INX, from (where in the effect to start) and speed. host is what it is drawn into */
function inWipe(how,X,host){
  const el=host||IN.el,from=X.from||0,speed=X.speed||1;let cv=null;
  try{
    const G=inReady();if(!G)return false;const {g,U}=G,ut=U.t,ur=U.res;cv=G.cv;
    let s=Math.min(1,(introSmall()?860:1500)/innerWidth);
    const size=()=>{cv.width=Math.round(innerWidth*s);cv.height=Math.round(innerHeight*s)};size();
    g.uniform1i(U.mode,how==='ring'?0:1);g.uniform1f(U.hit,X.hit);g.uniform1f(U.soft,X.soft||1);
    const t0=performance.now();let last=t0,slow=0;
    const f=()=>{
      const n=performance.now(),t=from+(n-t0)/1000*speed;
      /* a computer that can't keep up gets a softer picture, never a choppy one */
      if(n-last>30&&++slow===4&&s>.35){s*=.6;size();slow=0}last=n;
      g.viewport(0,0,cv.width,cv.height);g.uniform2f(ur,cv.width,cv.height);g.uniform1f(ut,t);g.drawArrays(g.TRIANGLES,0,3);
      if(t<X.len&&cv.isConnected)requestAnimationFrame(f);else cv.remove()
    };
    el.appendChild(cv);f();return true;
  }catch(e){console.warn('intro:',e.message);if(cv)cv.remove();return false}
}

/* ===================== THE OPENING ANIMATION =====================
   Every visit after the intro opens with a short one, chosen in Settings > Effects. They are the intro's own endings, cut short.
   Like the intro they only play where the launcher is going to stay, and never with effects off. */
const OPENS=[['splash','Splash'],['wave','Big wave'],['erupt','Eruption'],['float','Float up'],['any','Surprise me'],['off','None']],OPEN_DEF='splash';
const OPX={splash:{how:'wave',hit:1.5,len:2.7,from:1.16,speed:1,soft:.5},wave:{how:'wave',hit:1.5,len:2.7,from:.1,speed:1.25,soft:.55},erupt:{how:'ring',hit:.8,len:2.2,from:.12,speed:1,soft:.6}};
const openPref=()=>{const v=store.get('openAnim',OPEN_DEF);return OPENS.some(o=>o[0]===v)?v:OPEN_DEF};
let openPick='';
function openKind(){
  let k=openPref();if(k==='any')k=openPick||(openPick=['splash','wave','erupt','float'][Math.floor(Math.random()*4)]);
  return k!=='off'&&effects()==='subtle'?'float':k;
}
const openWanted=()=>introSeen()&&!PENDING_INVITE&&!document.hidden&&effects()!=='off'&&openPref()!=='off'&&(inBlank()||!blankClickOn());
/* get the water and the sound ready while the loading screen is still up */
if(openWanted()){if(OPX[openKind()])try{inPrep()}catch(_){}setTimeout(()=>opPrep(openKind()),0)}

/* ---- its sound: music/cove/open-<kind>.mp3 ----
   Each file is made for its own animation and starts together with it. The surface breaks at .34 s in splash, 1.12 s in wave and
   .68 s in erupt, so changing a time in OPX means changing the sound too.
   Browsers keep a new tab silent until it has been clicked, and the about:blank tab hasn't been. The tab it came from has, so the
   sound is played from there: that tab stays open behind this one until the sound is over (leaveSoon in 37-about-blank.js). */
const OPSV=[['off','Off',0],['low','Quiet',.25],['mid','Normal',.55],['high','Loud',1]];
const opVol=()=>(OPSV.find(v=>v[0]===store.get('open.vol','mid'))||OPSV[2])[2];
const opClicked=w=>{try{return w.navigator.userActivation.hasBeenActive}catch(_){return false}};
function opFrom(){
  if(opClicked(window))return window;
  try{const o=window.opener;if(o&&!o.closed&&opClicked(o))return o}catch(_){}
  return window;
}
const OPS={a:null,k:'',ready:null,watch:null};
const opFile=k=>'music/cove/open-'+k+'.mp3';
/* newer than HM_PIN, so jsDelivr doesn't have these: the site itself, then GitHub */
const opUrls=k=>[HM_LOCAL,HM_CDN[HM_CDN.length-1]].map(b=>b(opFile(k))).filter(Boolean);
function opPrep(k){
  if(OPS.a&&OPS.k===k)return OPS.ready;
  opStop();if(!opVol())return OPS.ready=Promise.resolve();
  const l=opUrls(k);let i=0,a;
  try{a=new (opFrom().Audio)()}catch(_){a=new Audio()}
  OPS.a=a;OPS.k=k;a.preload='auto';
  return OPS.ready=new Promise(r=>{a.oncanplaythrough=r;a.onerror=()=>{if(++i<l.length)a.src=l[i];else r()};a.src=l[0]});
}
/* tells the tab this one came from that it can close now */
function opDone(){try{window.__coveOpen='done'}catch(_){}}
function opStop(){
  const a=OPS.a;OPS.a=null;OPS.k='';if(OPS.watch){OPS.watch();OPS.watch=null}
  if(a)try{a.onended=a.onerror=a.oncanplaythrough=null;a.pause()}catch(_){}
}
function opPlay(k){
  const v=opVol();if(!v){opDone();return}
  opPrep(k);const a=OPS.a,t0=performance.now(),over=()=>{if(OPS.a===a)opStop();opDone()};
  a.volume=v;a.onended=over;
  /* a busy computer can start it late: catch up with the picture, or leave it out when the moment has gone */
  const sync=()=>{if(OPS.a!==a||a.ended)return;const s=(performance.now()-t0)/1000;if(s-a.currentTime>.12)a.currentTime=s};
  a.play().then(()=>{if(performance.now()-t0>900)over();else{sync();setTimeout(sync,220)}}).catch(over);
  /* Quick Pause, the cloak and leaving the tab cut it off at once */
  const look=()=>{if(document.hidden||ROOT.classList.contains('covered'))over()},mo=new MutationObserver(look),tm=setTimeout(over,6500);
  mo.observe(ROOT,{attributes:true,attributeFilter:['class']});document.addEventListener('visibilitychange',look);
  OPS.watch=()=>{mo.disconnect();clearTimeout(tm);document.removeEventListener('visibilitychange',look)};
}
/* gives the sound a moment to arrive, but never holds the launcher up for long */
function openStart(k,bootOut,next){
  const p=opVol()&&opClicked(opFrom())?Promise.race([opPrep(k),new Promise(r=>setTimeout(r,700))]):Promise.resolve();
  p.then(()=>openRun(k,bootOut,next));
}
/* is the next tab going to want this one for its sound? Then have the sound here already */
const opHold=()=>!!opVol()&&introSeen()&&!PENDING_INVITE&&effects()!=='off'&&openPref()!=='off';
READY.then(()=>{if(!inBlank()&&blankClickOn()&&opHold())setTimeout(()=>(openPref()==='any'?['splash','wave','erupt','float']:[openKind()]).forEach(k=>{const a=new Audio(),l=opUrls(k);a.preload='auto';a.onerror=()=>{a.onerror=null;if(l[1])a.src=l[1]};a.src=l[0]}),1200)});
let openOn=false;
function openRun(kind,bootOut,next){
  const out=()=>{if(bootOut){const f=bootOut;bootOut=null;f();const b=$('#boot');if(b&&kind!=='float'&&kind!=='erupt')b.remove()}},X=OPX[kind];
  if(openOn||IN.on){out();if(next)next();return}
  const end=()=>{openOn=false;openPick='';inFree();if(host)host.remove();ROOT.classList.remove('intro-on');if(next)next()};
  let host=null;openOn=true;
  if(!X){ROOT.classList.add('intro-on');out();opPlay('float');introRise('float');setTimeout(end,1100);return}
  host=document.createElement('div');host.className='opn';host.setAttribute('aria-hidden','true');document.body.appendChild(host);
  const at=t=>Math.max(0,(t-X.from)/X.speed*1000);
  const go=()=>{
    if(!inWipe(X.how,X,host)){ROOT.classList.add('intro-on');out();opPlay('float');introRise('float');setTimeout(end,1100);return}
    opPlay(kind);
    if(kind==='splash')host.animate([{opacity:0},{opacity:1}],{duration:190,easing:'ease-out'});
    /* the screen under it changes while the water covers everything */
    if(kind!=='erupt')setTimeout(()=>{ROOT.classList.add('intro-on');out()},kind==='splash'?200:at(1.12));
    setTimeout(()=>introRise(X.how),at(X.hit));setTimeout(end,at(X.len)+60);
  };
  if(kind==='erupt'){
    /* this one starts from the open sea */
    const sh=$('.shell');if(!bootOut&&sh)sh.animate([{opacity:1},{opacity:0}],{duration:240});
    setTimeout(()=>{ROOT.classList.add('intro-on');out()},bootOut?0:230);setTimeout(go,bootOut?300:260);
  }else go();
}
function openPreview(){const k=openKind();if(k==='off'||effects()==='off'){toast('No opening animation');return}openStart(k,null,null)}
