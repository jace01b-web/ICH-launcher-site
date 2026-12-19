/* ======== js_holiday_music.js ======== */
/* ===================== HOLIDAY MUSIC (3.4) =====================
   Background music for holiday themes. Christmas is the only one with music
   for now; to give another holiday songs, add an entry to HM_SETS keyed by
   its theme key (see TH) and put the files in music/<folder>/ in the repo.

   ASKING. The first time a theme with music is showing (picked by hand or
   put on by the holiday calendar), the launcher asks once whether to play it,
   BEFORE the first-run tour. The answer is saved in this browser as
   ichl.music.on (true / false). It is never asked again; the music button in
   the top bar and Settings › Themes change it later.
   The launcher's "move to about:blank on the first click" swallows that first
   click, so the answer is saved on pointerup / keydown, which come before the
   click. The new about:blank tab then already knows the answer.

   PLAYBACK. Two <audio> decks run through Web Audio:
     deck A gain ┐
                 ├─> presence gain ─> volume gain ─> speakers
     deck B gain ┘
   · songs cross-fade into each other on equal-power curves (4 s), and a
     skip cross-fades too (1.2 s), so nothing ever cuts or clicks;
   · the presence gain fades everything out when the tab is hidden, an app,
     Quick Pause or the cloak covers the launcher, or the music is turned off,
     and then pauses the decks so nothing keeps decoding in the background;
     it fades back in from the same spot when you return;
   · gains are automated on the audio thread, so fades stay smooth even when
     the page is busy. Where Web Audio is missing, element.volume is stepped
     instead. The files themselves are levelled to -16 LUFS so no song is
     louder than the last.
   Browsers only allow sound after a click or a key press, so a returning
   visitor's music starts on their first click or key press.

   FILES. Each song is its own MP3 in music/christmas/ (cut from the source
   mix at its silences, levelled, 48 kHz VBR). The launcher usually runs from
   a document.write()n copy or about:blank, where relative URLs mean
   nothing, so they are loaded from jsDelivr first (correct type, CORS, fast),
   then its Fastly mirror, then raw.githubusercontent.com, then the page's
   own server. Whichever answers is remembered for the rest of the visit.  */
const HM_REPO='jace01b-web/ICH-launcher-site',HM_BR='main';
const HM_SETS={
  xmas:{name:'Christmas',emoji:'🎄',dir:'music/christmas/',tracks:[
    ['Aesthetic Christmas Instrumental','01-aesthetic-christmas-instrumental.mp3',156.9],
    ['Sleigh Bells','02-sleigh-bells.mp3',106.3],
    ['All I Want for Christmas (Remix)','03-all-i-want-for-christmas-remix.mp3',38],
    ['Merry Little Christmas','04-merry-little-christmas.mp3',162.4],
    ['Cozy Instrumental','05-cozy-instrumental.mp3',123.2],
    ['Jingle Bell Rock (Remix)','06-jingle-bell-rock-remix.mp3',63.4],
    ['Santa Tell Me (Remix)','07-santa-tell-me-remix.mp3',50.6],
    ['Christmas Instrumental','08-christmas-instrumental.mp3',153.5],
    ['Rudolph the Red-Nosed Reindeer (Remix)','09-rudolph-remix.mp3',146]
  ]}
};
/* where this page really lives: about:blank copies written by the launcher keep their creator's address */
const HM_HOME=(()=>{try{const u=new URL(document.baseURI||location.href);return /^(https?|file):$/.test(u.protocol)?u:null}catch(_){return null}})();
/* Opened straight from the files (file://): the songs sit right beside index.html, and the browser
   won't let Web Audio touch file:// audio, so that case plays the files directly (plain mode). */
const HM_FILE=!!HM_HOME&&HM_HOME.protocol==='file:';
const HM_LOCAL=f=>{try{return HM_HOME?new URL(f,HM_HOME).href:null}catch(_){return null}};
const HM_CDN=[
  f=>'https://cdn.jsdelivr.net/gh/'+HM_REPO+'@'+HM_BR+'/'+f,
  f=>'https://fastly.jsdelivr.net/gh/'+HM_REPO+'@'+HM_BR+'/'+f,
  f=>'https://raw.githubusercontent.com/'+HM_REPO+'/'+HM_BR+'/'+f
];
const HM_BASES=HM_FILE?[HM_LOCAL,...HM_CDN]:[...HM_CDN,HM_LOCAL];
const HM_LOAD_TO=10000;   /* a mirror that hasn't started sending the song in 10 s counts as failed */
const HM_XF=4,HM_SKIP=1.2,HM_PREP=30;      /* cross-fade, skip fade, seconds before the end to preload the next song */
Object.assign(PATHS,{
  hmPrev:'M18 6.5 10 12l8 5.5ZM6.5 6.5v11',
  hmNext:'M6 6.5 14 12l-8 5.5ZM17.5 6.5v11',
  hmShuf:'M4 7.5h3c4.8 0 5.2 9 10 9h3m0 0-2.4-2.4M20 16.5l-2.4 2.4M4 16.5h3c1.7 0 2.7-1.1 3.6-2.6M20 7.5h-3c-1.7 0-2.7 1.1-3.6 2.6M20 7.5l-2.4-2.4M20 7.5l-2.4 2.4',
  hmVol:'M4.5 9.5h3l4-3.5v12l-4-3.5h-3ZM15 9.3a4 4 0 0 1 0 5.4M17.6 6.9a7.4 7.4 0 0 1 0 10.2',
  hmMute:'M4.5 9.5h3l4-3.5v12l-4-3.5h-3ZM15.5 9.5l5 5m0-5-5 5'
});

const hmPref=()=>{const v=store.get('music.on',null);return v===true?true:v===false?false:null};
const hmVolPref=()=>{const v=+store.get('music.vol',60);return isFinite(v)?Math.max(0,Math.min(100,v)):60};
const hmShufPref=()=>store.get('music.shuffle',false)===true;
const hmSetKey=()=>(curKey&&HM_SETS[curKey])?curKey:null;
const hmSet=()=>{const k=hmSetKey();return k?HM_SETS[k]:null};
const hmAvail=()=>!!hmSet();
const hmGain=v=>v<=0?0:Math.pow(v/100,2);   /* a perceptual volume curve: 60 → -8.9 dB, 30 → -21 dB */
const hmFmt=s=>{s=Math.max(0,Math.floor(s||0));return Math.floor(s/60)+':'+pad(s%60)};
const hmCovered=()=>ROOT.classList.contains('covered')||ROOT.classList.contains('app-open');

const HM={ctx:null,wa:false,decks:null,cur:0,key:null,idx:0,running:false,userPaused:false,unlocked:false,
  armed:false,ever:false,xf:null,hideT:0,tick:0,saved:0,nextIdx:-1,hist:[],bag:[],fails:0,base:null,errToast:0,seekDrag:false,lastState:''};

/* ---------- gains: Web Audio params, or stepped element.volume as a fallback ---------- */
function hmCurve(from,to,n,shape){
  const a=new Float32Array(n);
  for(let i=0;i<n;i++){
    const p=i/(n-1);
    const f=shape==='s'?(1-Math.cos(p*Math.PI))/2:(to>from?Math.sin(p*Math.PI/2):1-Math.cos(p*Math.PI/2));
    a[i]=from+(to-from)*f;
  }
  return a;
}
function hmWaParam(p){
  return{
    get value(){return p.value},
    set(x){const t=HM.ctx.currentTime;p.cancelScheduledValues(t);p.setValueAtTime(x,t)},
    ramp(to,dur,shape){
      const c=HM.ctx,t=c.currentTime,from=p.value;
      p.cancelScheduledValues(t);p.setValueAtTime(from,t);
      if(dur<=.02||Math.abs(to-from)<1e-4){p.setValueAtTime(to,t+.005);return}
      try{p.setValueCurveAtTime(hmCurve(from,to,Math.max(24,Math.round(dur*90)),shape),t+.005,dur)}
      catch(_){p.linearRampToValueAtTime(to,t+.005+dur)}
    }
  };
}
const HMF=new Set();let hmFT=0;
function hmFakeParam(){
  const o={v:0,tw:null,
    get value(){return o.v},
    set(x){o.tw=null;o.v=x;HMF.delete(o);hmFakeApply()},
    ramp(to,dur,shape){if(dur<=.02){o.set(to);return}o.tw={from:o.v,to,t0:performance.now(),d:dur*1000,shape};HMF.add(o);hmFakeLoop()}};
  return o;
}
function hmFakeLoop(){
  if(hmFT)return;
  hmFT=setInterval(()=>{
    const n=performance.now();
    HMF.forEach(o=>{const w=o.tw;if(!w){HMF.delete(o);return}
      const p=Math.min(1,(n-w.t0)/w.d),f=w.shape==='s'?(1-Math.cos(p*Math.PI))/2:(w.to>w.from?Math.sin(p*Math.PI/2):1-Math.cos(p*Math.PI/2));
      o.v=w.from+(w.to-w.from)*f;if(p>=1){o.v=w.to;o.tw=null;HMF.delete(o)}});
    hmFakeApply();
    if(!HMF.size){clearInterval(hmFT);hmFT=0}
  },16);
}
function hmFakeApply(){
  if(HM.wa||!HM.decks)return;
  const m=HM.pres.value*HM.vol.value;
  HM.decks.forEach(d=>{try{d.el.volume=Math.max(0,Math.min(1,d.g.value*m))}catch(_){}});
}

/* ---------- the audio graph, built on the first click or key press ---------- */
function hmBuild(){
  if(HM.decks)return;
  const mk=()=>{const el=new Audio();if(!HM_FILE)el.crossOrigin='anonymous';el.preload='auto';
    try{el.setAttribute('playsinline','');el.disableRemotePlayback=true}catch(_){}return el};
  const AC=window.AudioContext||window.webkitAudioContext;
  let decks=null;
  if(AC&&!HM_FILE){
    try{
      let ctx;try{ctx=new AC({latencyHint:'playback'})}catch(_){ctx=new AC()}
      const busP=ctx.createGain(),busV=ctx.createGain();
      busP.gain.value=0;busV.gain.value=hmGain(hmVolPref());
      /* a safety limiter that only acts above -1.5 dBFS: at normal volumes it never touches the
         sound, and at full volume two songs overlapping in a cross-fade can never clip */
      let out=ctx.destination;
      try{const lim=ctx.createDynamicsCompressor();lim.threshold.value=-1.5;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=.002;lim.release.value=.2;lim.connect(ctx.destination);out=lim}catch(_){}
      busP.connect(busV);busV.connect(out);
      decks=[0,1].map(n=>{const el=mk(),src=ctx.createMediaElementSource(el),g=ctx.createGain();g.gain.value=0;src.connect(g);g.connect(busP);return{el,n,g:g.gain}});
      HM.ctx=ctx;HM.wa=true;
      HM.pres=hmWaParam(busP.gain);HM.vol=hmWaParam(busV.gain);
      decks.forEach(d=>{d.g=hmWaParam(d.g)});
    }catch(_){decks=null;HM.wa=false;try{HM.ctx&&HM.ctx.close()}catch(e){}HM.ctx=null}
  }
  if(!decks){
    /* no Web Audio: fades step element.volume instead (fine everywhere but iOS) */
    HM.wa=false;HM.pres=hmFakeParam();HM.vol=hmFakeParam();HM.vol.v=hmGain(hmVolPref());
    decks=[0,1].map(n=>({el:mk(),n,g:hmFakeParam()}));
  }
  HM.decks=decks.map(d=>{
    d.idx=-1;d.key=null;d.b=0;
    d.el.addEventListener('error',()=>hmDeckErr(d));
    d.el.addEventListener('ended',()=>{if(HM.decks[HM.cur]===d&&!HM.xf&&HM.running)hmCross(hmNext(),.6,false)});
    d.el.addEventListener('timeupdate',()=>{if(HM.decks[HM.cur]===d)hmCheck()});
    d.el.addEventListener('waiting',()=>{d.wait=true;if(HM.decks[HM.cur]===d)hmUI()});
    d.el.addEventListener('playing',()=>{d.wait=false;clearTimeout(d.to);if(HM.decks[HM.cur]===d)hmUI()});
    d.el.addEventListener('canplay',()=>{clearTimeout(d.to);if(HM.decks[HM.cur]===d)hmUI()});
    return d;
  });
  hmFakeApply();
  hmMediaSession();
}
/* load song i of the current set into a deck (no-op if it is already there) */
function hmLoad(d,i,fresh){
  const set=hmSet();if(!set)return;
  if(d.idx===i&&d.key===HM.key&&!fresh&&d.el.src)return;
  if(HM.base==null){const b=+store.get('music.base',0);HM.base=b>=0&&b<HM_BASES.length?b:0}
  d.idx=i;d.key=HM.key;d.b=HM.base;d.tried=0;
  hmSrc(d);
}
/* each deck walks the mirrors in a ring, starting from the one that last worked */
function hmSrc(d){
  const set=HM_SETS[d.key];if(!set)return;
  let u=null;
  while(d.tried<HM_BASES.length&&!(u=HM_BASES[d.b](set.dir+set.tracks[d.idx][1]))){d.b=(d.b+1)%HM_BASES.length;d.tried++}
  if(!u){hmFail(d);return}
  d.tried++;
  d.el.src=u;
  try{d.el.load()}catch(_){}
  clearTimeout(d.to);
  d.to=setTimeout(()=>{if(d.el.readyState<2&&d.el.getAttribute('src')===u&&(HM.running||HM.decks[1-HM.cur]===d))hmDeckErr(d)},HM_LOAD_TO);
}
function hmDeckErr(d){
  if(!d.el.getAttribute('src'))return;
  clearTimeout(d.to);
  d.b=(d.b+1)%HM_BASES.length;
  if(d.tried<HM_BASES.length){const t=d.el.currentTime||0,was=!d.el.paused;hmSrc(d);if(t>1)try{d.el.currentTime=t}catch(_){}
    if(was||(HM.running&&HM.decks[HM.cur]===d))hmPlayEl(d);return}
  hmFail(d);
}
function hmFail(d){
  /* every mirror refused this song: skip it, and stop after a full round of failures */
  HM.fails++;
  if(!HM.ever||HM.fails>=HM_SETS[d.key].tracks.length){
    HM.running=false;HM.state='error';hmPauseAll();
    if(Date.now()-HM.errToast>20000){HM.errToast=Date.now();toast(HM_FILE?'Couldn’t find the songs. Keep the music folder next to index.html.':'Couldn’t load the holiday music. Check your connection and try again.','err')}
    hmUI();return;
  }
  if(HM.decks[HM.cur]===d){if(HM.running)hmCross(hmNext(),.4,true)}
  else{d.idx=-1;d.key=null;try{d.el.removeAttribute('src');d.el.load()}catch(_){}if(HM.nextIdx>=0)HM.nextIdx=-1}
}
const HM_BASE_OK=d=>{if(HM.base!==d.b){HM.base=d.b;store.set('music.base',d.b)}HM.fails=0;HM.ever=true};
function hmPlayEl(d){
  const p=d.el.play();
  if(p&&p.then)p.then(()=>{HM_BASE_OK(d);HM.state='';hmUI()},e=>{
    if(e&&e.name==='NotAllowedError'){HM.noAuto=true;HM.unlocked=false;HM.running=false;clearInterval(HM.tick);hmArm();hmUI()}
  });
}
function hmPauseAll(){if(!HM.decks)return;HM.decks.forEach(d=>{try{d.el.pause()}catch(_){}})}

/* ---------- order ---------- */
function hmNext(){
  const set=hmSet();if(!set)return 0;const n=set.tracks.length;
  if(HM.nextIdx>=0&&HM.nextIdx<n)return HM.nextIdx;
  if(!hmShufPref())return(HM.idx+1)%n;
  if(!HM.bag.length){HM.bag=[...Array(n).keys()].filter(i=>i!==HM.idx);for(let i=HM.bag.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;[HM.bag[i],HM.bag[j]]=[HM.bag[j],HM.bag[i]]}}
  return HM.bag[0];
}
function hmPrevIdx(){
  const set=hmSet();if(!set)return 0;
  if(HM.hist.length)return HM.hist[HM.hist.length-1];
  return(HM.idx-1+set.tracks.length)%set.tracks.length;
}

/* ---------- moving between songs ---------- */
function hmCross(i,dur,manual,fromPrev){
  if(!HM.decks)return;
  const set=hmSet();if(!set)return;
  if(HM.xf)hmXfDone();
  const a=HM.decks[HM.cur],b=HM.decks[1-HM.cur];
  if(!fromPrev&&i!==HM.idx){HM.hist.push(HM.idx);if(HM.hist.length>30)HM.hist.shift()}
  const bi=HM.bag.indexOf(i);if(bi>=0)HM.bag.splice(bi,1);
  HM.nextIdx=-1;HM.idx=i;HM.cur=1-HM.cur;
  hmLoad(b,i);
  try{if(b.el.currentTime>.05)b.el.currentTime=0}catch(_){}
  b.g.set(0);
  hmSave(true);hmMediaMeta();
  if(!HM.running){                       /* paused: just line the new song up */
    try{a.el.pause()}catch(_){}a.g.set(0);b.g.set(1);hmUI();return;
  }
  a.g.ramp(0,manual?Math.min(dur,.9):dur,'eq');
  const x={a,b,t:0};HM.xf=x;
  const go=()=>{if(HM.xf!==x)return;b.g.ramp(1,dur,'eq');clearTimeout(x.t);x.t=setTimeout(()=>{if(HM.xf===x)hmXfDone()},dur*1000+120)};
  hmPlayEl(b);
  if(b.el.readyState>=3)go();
  else{
    const on=()=>{b.el.removeEventListener('playing',on);go()};
    b.el.addEventListener('playing',on);
    x.t=setTimeout(()=>{b.el.removeEventListener('playing',on);go()},9000);
  }
  hmUI();
}
function hmXfDone(){
  const x=HM.xf;if(!x)return;HM.xf=null;clearTimeout(x.t);
  try{x.a.el.pause()}catch(_){}
  x.a.g.set(0);
  if(HM.decks[HM.cur]===x.b&&x.b.g.value<.999&&!x.b.g.tw)x.b.g.ramp(1,.25,'eq');
}
/* called on timeupdate and by the ticker: preload, then cross-fade near the end */
function hmCheck(){
  if(!HM.running||HM.xf||!HM.decks)return;
  const d=HM.decks[HM.cur],el=d.el,dur=el.duration,t=el.currentTime;
  if(!isFinite(dur)||dur<=0)return;
  const left=dur-t;
  if(left<=HM_PREP){
    if(HM.nextIdx<0)HM.nextIdx=hmNext();
    const o=HM.decks[1-HM.cur];if(o.idx!==HM.nextIdx||o.key!==HM.key)hmLoad(o,HM.nextIdx);
  }
  if(left<=HM_XF+.05&&dur>HM_XF*3)hmCross(HM.nextIdx>=0?HM.nextIdx:hmNext(),HM_XF,false);
  if(Date.now()-HM.saved>5000)hmSave();
}
function hmSave(force){
  if(!HM.decks||!HM.key)return;
  HM.saved=Date.now();
  const d=HM.decks[HM.cur];
  store.set('music.pos',{k:HM.key,i:HM.idx,t:Math.floor(force?0:(d.el.currentTime||0))});
}

/* ---------- running / not running ---------- */
function hmStartSet(){
  const k=hmSetKey();if(!k||HM.key===k)return;
  HM.key=k;HM.hist=[];HM.bag=[];HM.nextIdx=-1;HM.fails=0;
  const set=HM_SETS[k],p=store.get('music.pos',null);
  let i=0,t=0;
  if(p&&p.k===k&&p.i>=0&&p.i<set.tracks.length){i=p.i;t=+p.t||0;if(t>set.tracks[i][2]-HM_XF*2){i=(i+1)%set.tracks.length;t=0}}
  HM.idx=i;HM.startAt=t;
  if(HM.decks){
    if(HM.xf)hmXfDone();
    hmPauseAll();HM.decks.forEach(d=>{d.g.set(0);d.idx=-1;d.key=null});
    HM.cur=0;
  }
}
function hmResume(){
  hmBuild();hmStartSet();
  const d=HM.decks[HM.cur];
  clearTimeout(HM.hideT);
  if(HM.ctx&&HM.ctx.state==='suspended'){try{HM.ctx.resume()}catch(_){}}
  if(d.idx!==HM.idx||d.key!==HM.key){
    hmLoad(d,HM.idx,true);d.g.set(1);
    if(HM.startAt>0){
      const t=HM.startAt;HM.startAt=0;
      const seek=()=>{try{d.el.currentTime=t}catch(_){}};
      if(d.el.readyState>=1)seek();else d.el.addEventListener('loadedmetadata',seek,{once:true});
    }
    hmMediaMeta();
  }else if(d.g.value<.5&&!HM.xf)d.g.set(1);
  if(HM.running&&!d.el.paused){HM.pres.ramp(1,1.1,'s');return}
  HM.running=true;
  if(HM.xf&&HM.xf.a.el.paused)hmXfDone();
  hmPlayEl(d);
  /* fade in once sound is actually coming out, so a slow connection never starts it abruptly */
  const fade=()=>{if(HM.running)HM.pres.ramp(1,1.6,'s')};
  if(d.el.readyState>=3)fade();
  else{
    HM.pres.set(0);
    const on=()=>{d.el.removeEventListener('playing',on);clearTimeout(ft);fade()},ft=setTimeout(on,12000);
    d.el.addEventListener('playing',on);
  }
  clearInterval(HM.tick);HM.tick=setInterval(()=>{hmCheck();if(hmPop&&!hmPop.hidden)hmProg()},250);
  hmUI();
}
function hmSuspend(dur){
  if(!HM.running){hmUI();return}
  HM.running=false;
  clearInterval(HM.tick);HM.tick=0;
  hmSave();
  HM.pres.ramp(0,dur,'s');
  clearTimeout(HM.hideT);
  HM.hideT=setTimeout(()=>{
    if(HM.running)return;
    if(HM.xf)hmXfDone();
    hmPauseAll();
    if(HM.ctx&&HM.ctx.state==='running'){try{HM.ctx.suspend()}catch(_){}}
  },dur*1000+80);
  hmUI();
}
/* the one place that decides whether music should be playing right now */
function hmSync(){
  const set=hmSet();
  if(!set){if(HM.running)hmSuspend(1.2);hmUI();return}
  if(HM.key&&HM.key!==curKey&&HM.running){hmSuspend(.8);setTimeout(hmSync,900);return}
  const want=hmPref()===true&&!HM.userPaused&&HM.state!=='error';
  const can=!document.hidden&&!hmCovered();
  if(want&&can){
    if(!HM.unlocked){hmArm();if(!HM.unlocked){hmUI();return}}
    hmResume();
  }else hmSuspend(document.hidden?.6:.9);
}
/* sound needs a click or a key press first; the first one starts the music */
function hmArm(){
  if(HM.armed)return;
  /* already clicked this page (sticky activation)? then sound is allowed now */
  try{if(!HM.noAuto&&navigator.userActivation&&navigator.userActivation.hasBeenActive){HM.unlocked=true;return}}catch(_){}
  HM.armed=true;
  const go=e=>{
    if(e.type==='keydown'&&(e.key==='Escape'||e.key==='Shift'||e.key==='Control'||e.key==='Alt'||e.key==='Meta'))return;
    if(e.isTrusted===false)return;
    document.removeEventListener('click',go,true);document.removeEventListener('keydown',go,true);document.removeEventListener('touchend',go,true);
    HM.armed=false;HM.unlocked=true;HM.noAuto=false;
    hmBuild();
    if(HM.ctx&&HM.ctx.state!=='running'){try{HM.ctx.resume()}catch(_){}}
    hmSync();
  };
  /* listening for click, not pointerdown: when the first click moves the launcher into
     about:blank, that click never reaches us, so this tab never starts music it is about to close */
  document.addEventListener('click',go,true);document.addEventListener('keydown',go,true);document.addEventListener('touchend',go,true);
}
/* a click on one of our own controls: it counts as the unlock */
function hmGesture(){
  HM.unlocked=true;hmBuild();
  if(HM.ctx&&HM.ctx.state!=='running'){try{HM.ctx.resume()}catch(_){}}
}

/* ---------- user actions ---------- */
function hmSetOn(on,gesture){
  store.set('music.on',!!on);
  if(gesture)hmGesture();
  if(on){HM.userPaused=false;if(HM.state==='error'){HM.state='';HM.fails=0;HM.base=null}}
  hmSync();refreshMusicUI();
}
function hmToggle(){
  hmGesture();
  if(hmPref()!==true){hmSetOn(true,true);return}
  if(HM.running){HM.userPaused=true;hmSuspend(.7)}
  else{HM.userPaused=false;if(HM.state==='error'){HM.state='';HM.fails=0;HM.base=null}hmSync()}
  hmUI();
}
function hmSkip(dir){
  const set=hmSet();if(!set)return;
  hmGesture();
  if(hmPref()!==true)store.set('music.on',true);
  HM.userPaused=false;
  if(!HM.decks)hmBuild();
  hmStartSet();
  if(dir<0){
    const d=HM.decks[HM.cur];
    if(HM.running&&d.idx===HM.idx&&d.el.currentTime>4){hmSeek(0);return}
    const p=hmPrevIdx();if(HM.hist.length)HM.hist.pop();
    hmCross(p,HM_SKIP,true,true);
  }else hmCross(hmNext(),HM_SKIP,true);
  hmSync();
}
function hmPick(i){
  const set=hmSet();if(!set||i<0||i>=set.tracks.length)return;
  hmGesture();
  if(hmPref()!==true)store.set('music.on',true);
  HM.userPaused=false;hmBuild();hmStartSet();
  if(i===HM.idx){if(!HM.running)hmSync();return}
  hmCross(i,HM_SKIP,true);
  hmSync();
}
function hmSeek(t){
  if(!HM.decks)return;
  const d=HM.decks[HM.cur];if(!isFinite(d.el.duration))return;
  if(HM.xf)hmXfDone();
  if(!HM.running){try{d.el.currentTime=t}catch(_){}hmSave();hmProg();return}
  /* a tiny dip around the jump, so it never clicks */
  d.g.ramp(0,.12,'s');
  setTimeout(()=>{try{d.el.currentTime=t}catch(_){}d.g.ramp(1,.35,'s')},130);
}
function hmSetVol(v,quiet){
  v=Math.max(0,Math.min(100,Math.round(v)));
  store.set('music.vol',v);
  if(HM.vol)HM.vol.ramp(hmGain(v),.08,'s');
  if(!quiet)refreshMusicUI();
}

/* ---------- media keys and the browser's own media controls ---------- */
function hmMediaSession(){
  const ms=navigator.mediaSession;if(!ms)return;
  const h=(a,f)=>{try{ms.setActionHandler(a,f)}catch(_){}};
  h('play',()=>{HM.userPaused=false;if(hmPref()!==true)store.set('music.on',true);hmSync()});
  h('pause',()=>{HM.userPaused=true;hmSuspend(.6)});
  h('nexttrack',()=>hmSkip(1));
  h('previoustrack',()=>hmSkip(-1));
}
function hmMediaMeta(){
  const ms=navigator.mediaSession,set=hmSet();if(!ms||!set||!window.MediaMetadata)return;
  try{ms.metadata=new MediaMetadata({title:set.tracks[HM.idx][0],artist:set.name+' music',album:'Holiday music'})}catch(_){}
}

/* ---------- the top-bar button and its panel ---------- */
let hmPop=null;
function hmBtnHtml(){
  return '<button class="abtn icon hm-btn" id="hmBtn" type="button" hidden aria-haspopup="dialog" aria-expanded="false" title="Holiday music" aria-label="Holiday music">'
    +'<span class="hm-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>'+svgi('music','hm-note')+'<b class="hm-dot" aria-hidden="true"></b></button>';
}
function hmWireBtn(){const b=$('#hmBtn');if(b)b.onclick=e=>{e.stopPropagation();hmPopToggle()};hmUI()}
function hmStateName(){
  if(hmPref()!==true)return'off';
  if(HM.state==='error')return'error';
  if(HM.running){const d=HM.decks&&HM.decks[HM.cur];return d&&!HM.xf&&(d.el.readyState<3||d.wait)?'loading':'playing'}
  if(HM.userPaused)return'paused';
  if(!HM.unlocked)return'waiting';
  return'held';      /* the tab is hidden or something covers the launcher */
}
function hmUI(){
  const b=$('#hmBtn'),set=hmSet(),st=hmStateName();
  if(b){
    b.hidden=!set;
    b.dataset.st=st;
    const t=!set?'':st==='playing'?'Holiday music · '+set.tracks[HM.idx][0]:st==='loading'?'Holiday music · loading…':st==='waiting'?'Holiday music · starts when you click anywhere':st==='off'?'Holiday music is off':'Holiday music · paused';
    b.title=t;b.setAttribute('aria-label',t||'Holiday music');
  }
  if(!set&&hmPop&&!hmPop.hidden)hmPopClose();
  if(hmPop&&!hmPop.hidden)hmPopFill();
  const ms=navigator.mediaSession;if(ms)try{ms.playbackState=st==='playing'?'playing':(HM.decks?'paused':'none')}catch(_){}
  if(st!==HM.lastState){HM.lastState=st;const s=$('#hmSetStatus');if(s)s.innerHTML=hmStatusHtml()}
}
function hmPopBuild(){
  if(hmPop)return hmPop;
  const p=document.createElement('div');
  p.className='hm-pop';p.id='hmPop';p.hidden=true;
  p.setAttribute('role','dialog');p.setAttribute('aria-label','Holiday music');
  document.body.appendChild(p);
  p.addEventListener('click',e=>{
    const t=e.target.closest('[data-hm]');if(!t)return;
    const a=t.dataset.hm;
    if(a==='play')hmToggle();
    else if(a==='prev')hmSkip(-1);
    else if(a==='next')hmSkip(1);
    else if(a==='shuf'){store.set('music.shuffle',!hmShufPref());HM.bag=[];HM.nextIdx=-1;const o=HM.decks&&HM.decks[1-HM.cur];if(o&&!HM.xf){o.idx=-1}toast(hmShufPref()?'Shuffle on':'Shuffle off');hmPopFill(true)}
    else if(a==='mute'){const v=hmVolPref();if(v>0){store.set('music.volLast',v);hmSetVol(0)}else hmSetVol(store.get('music.volLast',60)||60)}
    else if(a==='on'){const on=hmPref()!==true;hmSetOn(on,true);toast(on?(hmSet()||{}).emoji+' Holiday music on':'Holiday music off')}
    else if(a==='row')hmPick(+t.dataset.i);
    else if(a==='close')hmPopClose();
  });
  p.addEventListener('input',e=>{
    if(e.target.id==='hmVol'){hmSetVol(+e.target.value,true);hmRangeFill(e.target);hmVolIcon()}
    if(e.target.id==='hmSeek'){HM.seekDrag=true;const d=HM.decks&&HM.decks[HM.cur];if(d&&isFinite(d.el.duration)){setT('hmCur',hmFmt(e.target.value/1000*d.el.duration))}hmRangeFill(e.target)}
  });
  p.addEventListener('change',e=>{
    if(e.target.id==='hmSeek'){const d=HM.decks&&HM.decks[HM.cur];if(d&&isFinite(d.el.duration))hmSeek(e.target.value/1000*d.el.duration);HM.seekDrag=false}
    if(e.target.id==='hmVol')refreshMusicUI();
  });
  p.addEventListener('pointerdown',e=>{if(e.target.id==='hmSeek')HM.seekDrag=true});
  return hmPop=p;
}
function hmPopFill(full){
  const p=hmPop,set=hmSet();if(!p||!set)return;
  const st=hmStateName(),on=hmPref()===true,n=set.tracks.length,tr=set.tracks[HM.idx]||set.tracks[0];
  if(full||p.dataset.k!==HM.key+'|'+on||!p.firstChild){
    p.dataset.k=HM.key+'|'+on;
    p.innerHTML='<i class="xm-cap" aria-hidden="true"></i><span class="hm-lights" aria-hidden="true">'+'<i></i>'.repeat(11)+'</span>'
     +'<div class="hm-head"><span class="hm-art" aria-hidden="true"><span>'+set.emoji+'</span></span>'
       +'<div class="hm-ht"><small>Holiday music</small><b>'+esc(set.name)+'</b></div>'
       +'<button class="tg'+(on?' on':'')+'" type="button" data-hm="on" role="switch" aria-checked="'+on+'" aria-label="Play holiday music"><i></i></button></div>'
     +(on
      ?'<div class="hm-now"><div class="hm-tt"><b id="hmTitle"></b><small id="hmSub"></small></div>'
        +'<div class="hm-prog"><span id="hmCur">0:00</span><input type="range" id="hmSeek" min="0" max="1000" value="0" step="1" aria-label="Position in song"><span id="hmDur">0:00</span></div>'
        +'<div class="hm-ctl">'
          +'<button class="hm-ib'+(hmShufPref()?' on':'')+'" type="button" data-hm="shuf" aria-pressed="'+hmShufPref()+'" title="Shuffle" aria-label="Shuffle">'+svgi('hmShuf')+'</button>'
          +'<button class="hm-ib" type="button" data-hm="prev" title="Previous song" aria-label="Previous song">'+svgi('hmPrev','fl')+'</button>'
          +'<button class="hm-pp" id="hmPP" type="button" data-hm="play" aria-label="Play"></button>'
          +'<button class="hm-ib" type="button" data-hm="next" title="Next song" aria-label="Next song">'+svgi('hmNext','fl')+'</button>'
          +'<button class="hm-ib" id="hmMuteB" type="button" data-hm="mute" title="Mute" aria-label="Mute"></button>'
        +'</div>'
        +'<div class="hm-vol"><span aria-hidden="true">'+svgi('hmVol')+'</span><input type="range" id="hmVol" min="0" max="100" step="1" value="'+hmVolPref()+'" aria-label="Music volume"><b id="hmVolN"></b></div>'
        +'</div>'
        +'<div class="hm-list" id="hmList" role="list">'
          +set.tracks.map((t,i)=>'<button class="hm-row" type="button" role="listitem" data-hm="row" data-i="'+i+'"><span class="hm-n"><em>'+(i+1)+'</em><span class="hm-eq" aria-hidden="true"><i></i><i></i><i></i></span></span><b>'+esc(t[0])+'</b><small>'+hmFmt(t[2])+'</small></button>').join('')
        +'</div>'
        +'<p class="hm-foot">Fades out when you switch tabs or open an app, and picks up where it left off.</p>'
      :'<div class="hm-offbox"><p>'+n+' cozy songs, playing softly in the background while you use the launcher.</p>'
        +'<button class="btn pri" type="button" data-hm="on">'+svgi('music')+'Turn on '+esc(set.name)+' music</button></div>');
  }
  if(!on)return;
  setT('hmTitle',tr[0]);
  const sub=st==='loading'?'Loading…':st==='waiting'?'Starts when you click anywhere':st==='held'?'Paused while you’re away':st==='error'?'Couldn’t load — press play to try again':'Song '+(HM.idx+1)+' of '+n+(hmShufPref()?' · shuffle':'');
  setT('hmSub',sub);
  const pp=$('#hmPP',p);if(pp){const pl=st==='playing'||st==='loading';pp.innerHTML=svgi(pl?'pause':'play',pl?'':'fl');pp.setAttribute('aria-label',pl?'Pause':'Play');pp.classList.toggle('on',pl)}
  $$('.hm-row',p).forEach(r=>{const a=+r.dataset.i===HM.idx;r.classList.toggle('on',a);r.classList.toggle('pl',a&&st==='playing');r.setAttribute('aria-current',a?'true':'false')});
  if(p._idx!==HM.idx||full){p._idx=HM.idx;hmListShow(!!full)}
  p.dataset.st=st;
  hmVolIcon();hmProg();
}
/* keep the playing song in view inside the list, without ever scrolling the page */
function hmListShow(center){
  const l=hmPop&&$('#hmList',hmPop),r=l&&$('.hm-row.on',l);if(!r)return;
  const top=r.offsetTop,bot=top+r.offsetHeight,h=l.clientHeight;
  let y=l.scrollTop;
  if(center)y=top-h/2+r.offsetHeight/2;
  else if(top<y+4)y=top-6;
  else if(bot>y+h-4)y=bot-h+6;
  y=Math.max(0,y);if(Math.abs(y-l.scrollTop)>1)l.scrollTo({top:y,behavior:center||effects()==='off'?'instant':'smooth'});
}
function hmVolIcon(){
  const b=$('#hmMuteB'),v=hmVolPref();if(!b)return;
  b.innerHTML=svgi(v>0?'hmVol':'hmMute');b.classList.toggle('on',v===0);b.title=v>0?'Mute':'Unmute';b.setAttribute('aria-label',b.title);
  const n=$('#hmVolN');if(n)n.textContent=v;
  const r=$('#hmVol');if(r){if(document.activeElement!==r)r.value=v;hmRangeFill(r)}
}
function hmRangeFill(r){const mx=+r.max||100;r.style.setProperty('--p',(r.value/mx*100).toFixed(2)+'%')}
function hmProg(){
  const p=hmPop;if(!p||p.hidden)return;
  const set=hmSet();if(!set)return;
  const d=HM.decks&&HM.decks[HM.cur];
  let t=0,du=(set.tracks[HM.idx]||[0,0,0])[2];
  if(d&&d.idx===HM.idx&&d.key===HM.key){t=d.el.currentTime||0;if(isFinite(d.el.duration)&&d.el.duration>0)du=d.el.duration}
  else if(HM.startAt)t=HM.startAt;
  const r=$('#hmSeek',p);
  if(r&&!HM.seekDrag){r.value=Math.round(Math.min(1,t/du)*1000);hmRangeFill(r);setT('hmCur',hmFmt(t))}
  setT('hmDur',hmFmt(du));
}
function hmPopPlace(){
  const p=hmPop,b=$('#hmBtn');if(!p||!b)return;
  const r=b.getBoundingClientRect(),vw=document.documentElement.clientWidth;
  if(vw<=560){p.style.left='10px';p.style.right='10px';p.style.top=Math.round(r.bottom+10)+'px';return}
  const w=p.offsetWidth||360;
  const x=Math.max(10,Math.min(vw-w-10,r.right-w+6));
  p.style.right='auto';p.style.left=Math.round(x)+'px';p.style.top=Math.round(r.bottom+10)+'px';
  p.style.setProperty('--ax',Math.round(r.left+r.width/2-x)+'px');
}
function hmPopOpen(){
  if(!hmSet())return;
  const p=hmPopBuild();
  clearTimeout(p._t);p.classList.remove('closing');
  p.hidden=false;hmPopFill(true);hmPopPlace();
  const b=$('#hmBtn');if(b)b.setAttribute('aria-expanded','true');
  try{closePop()}catch(_){}
  addEventListener('resize',hmPopPlace,{passive:true});
  setTimeout(()=>{const f=$('#hmPP',p)||$('[data-hm="on"]',p);try{f&&f.focus({preventScroll:true})}catch(_){}},40);
}
function hmPopClose(){
  const p=hmPop;if(!p||p.hidden||p.classList.contains('closing'))return;
  p.classList.add('closing');HM.seekDrag=false;
  const b=$('#hmBtn');if(b)b.setAttribute('aria-expanded','false');
  removeEventListener('resize',hmPopPlace);
  p._t=setTimeout(()=>{p.hidden=true;p.classList.remove('closing')},effects()==='off'?0:170);
}
function hmPopToggle(){hmPop&&!hmPop.hidden&&!hmPop.classList.contains('closing')?hmPopClose():hmPopOpen()}
document.addEventListener('click',e=>{
  if(hmPop&&!hmPop.hidden&&!e.composedPath().includes(hmPop)&&!e.target.closest('#hmBtn'))hmPopClose();
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&hmPop&&!hmPop.hidden){e.stopImmediatePropagation();hmPopClose();try{$('#hmBtn').focus({preventScroll:true})}catch(_){}}
},true);
addEventListener('scroll',()=>{if(hmPop&&!hmPop.hidden)hmPopPlace()},{passive:true,capture:true});

/* ---------- Settings › Themes ---------- */
function hmStatusHtml(){
  const set=hmSet(),st=hmStateName(),x=HM_SETS.xmas;
  if(!set)return '<div class="hstat"><span class="hs-e">🎵</span><div><b>No music for this theme</b><small>'+esc(x.name)+' has '+x.tracks.length+' songs. They play whenever the '+esc(x.name)+' theme is showing and music is on.</small></div></div>';
  const t=set.tracks[HM.idx]||set.tracks[0];
  const l=st==='playing'?'Playing: '+t[0]:st==='paused'?'Paused: '+t[0]:st==='waiting'?'Starts when you click anywhere':st==='held'?'Paused while you’re away':st==='error'?'Couldn’t load the music':st==='loading'?'Loading: '+t[0]:'Holiday music is off';
  return '<div class="hstat'+(st==='playing'?' on':'')+'"><span class="hs-e">'+set.emoji+'</span><div><b>'+esc(l)+'</b><small>'+set.tracks.length+' '+esc(set.name)+' songs, levelled to the same loudness and cross-faded. Use the music button at the top to switch songs.</small></div></div>';
}
function hmSetGrp(){
  const v=hmVolPref();
  return grp('Holiday music','Songs that play quietly in the background while a holiday theme with music is showing. Christmas is the only one with music for now.',
    tgl('thm','Play holiday music','Fades out when you switch tabs, open an app or use Quick Pause, and fades back in where it left off.',hmPref()===true)
   +row('Music volume','','<span class="hm-svol"><input type="range" id="thmVol" min="0" max="100" step="1" value="'+v+'" aria-label="Music volume"><b id="thmVolN">'+v+'</b></span>')
   +tgl('thms','Shuffle','Play the songs in a random order instead of in order.',hmShufPref())
   +'<div id="hmSetStatus">'+hmStatusHtml()+'</div>');
}
function hmSetWire(){
  bindToggle('thm','music.on',on=>{hmSetOn(on,true);toast(on?'Holiday music on':'Holiday music off')});
  bindToggle('thms','music.shuffle',on=>{HM.bag=[];HM.nextIdx=-1;const o=HM.decks&&HM.decks[1-HM.cur];if(o&&!HM.xf)o.idx=-1;if(hmPop&&!hmPop.hidden)hmPopFill(true)});
  const r=$('#thmVol');if(r){hmRangeFill(r);r.oninput=()=>{hmSetVol(+r.value,true);hmRangeFill(r);setT('thmVolN',r.value);hmVolIcon()}}
}
function refreshMusicUI(){
  const tg=$('#thm');if(tg){const on=hmPref()===true;tg.classList.toggle('on',on);tg.setAttribute('aria-checked',on)}
  const r=$('#thmVol');if(r&&document.activeElement!==r){r.value=hmVolPref();hmRangeFill(r);setT('thmVolN',r.value)}
  const s=$('#hmSetStatus');if(s)s.innerHTML=hmStatusHtml();
  hmUI();
}

/* ---------- the first-visit question ---------- */
let hmAskBg=null,hmAskNext=null;
const hmNeedsAsk=()=>hmPref()===null&&hmAvail();
function hmAskBlocked(){
  return PENDING_INVITE||launching||hmCovered()||V.classList.contains('show')||$('#qpause').classList.contains('on')
    ||$$('.modal-bg.show').length>0||ROOT.classList.contains('ob-open')||document.hidden;
}
function hmAsk(next){
  const set=hmSet();if(!set){if(next)next();return}
  hmAskNext=next||null;
  if(hmAskBg)hmAskBg.remove();
  const bg=document.createElement('div');bg.className='modal-bg hm-askbg';bg.id='hmAskBg';
  const show=set.tracks.slice(0,4);
  bg.innerHTML='<div class="modal hm-ask" role="dialog" aria-modal="true" aria-labelledby="hmAskT" aria-describedby="hmAskD">'
    +'<i class="xm-cap" aria-hidden="true"></i><span class="hm-lights" aria-hidden="true">'+'<i></i>'.repeat(13)+'</span>'
    +'<div class="hm-ask-art" aria-hidden="true"><span class="hm-disc"><span>'+set.emoji+'</span></span><span class="hm-notes"><i>♪</i><i>♫</i><i>♪</i></span></div>'
    +'<h2 id="hmAskT">Play some '+esc(set.name)+' music?</h2>'
    +'<p id="hmAskD">'+set.tracks.length+' cozy holiday songs, playing softly in the background while you use the launcher. They fade out when you switch tabs or open a game, and fade back in when you return.</p>'
    +'<ul class="hm-ask-list">'+show.map(t=>'<li><span>'+svgi('music')+'</span><b>'+esc(t[0])+'</b><small>'+hmFmt(t[2])+'</small></li>').join('')
      +(set.tracks.length>show.length?'<li class="more"><span></span><b>+ '+(set.tracks.length-show.length)+' more songs</b></li>':'')+'</ul>'
    +'<div class="mact"><button class="btn pri" id="hmYes" type="button">'+svgi('music')+'Yes, play music</button><button class="btn ghost" id="hmNo" type="button">No thanks</button></div>'
    +'<p class="hm-ask-foot">'+svgi('info')+'<span>You can change this any time with the music button at the top, or in Settings › Themes.</span></p>'
  +'</div>';
  document.body.appendChild(bg);hmAskBg=bg;
  const yes=$('#hmYes',bg),no=$('#hmNo',bg);
  /* saved on press, before the click: the about:blank move may swallow the click itself */
  const commit=on=>{if(hmPref()===null)store.set('music.on',on)};
  yes.addEventListener('pointerup',()=>commit(true));no.addEventListener('pointerup',()=>commit(false));
  yes.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')commit(true)});
  no.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')commit(false)});
  yes.onclick=()=>hmAnswer(true);no.onclick=()=>hmAnswer(false);
  bg.addEventListener('mousedown',e=>{if(e.target===bg){const m=$('.modal',bg);m.classList.remove('nudge');void m.offsetWidth;m.classList.add('nudge')}});
  bg.addEventListener('keydown',e=>{
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();commit(false);hmAnswer(false)}
    if(e.key==='Tab'){const f=[yes,no],i=f.indexOf(document.activeElement);e.preventDefault();f[(i+(e.shiftKey?f.length-1:1))%f.length].focus()}
  });
  modalShow(bg);
  setTimeout(()=>{try{yes.focus({preventScroll:true})}catch(_){}},60);
}
function hmAnswer(on){
  store.set('music.on',!!on);
  if(on){hmGesture();HM.userPaused=false}
  const bg=hmAskBg;
  modalHide(bg);
  setTimeout(()=>{if(bg)bg.remove();if(hmAskBg===bg)hmAskBg=null},260);
  hmSync();refreshMusicUI();
  if(on){const b=$('#hmBtn');if(b){b.classList.remove('hm-hi');void b.offsetWidth;b.classList.add('hm-hi');setTimeout(()=>b.classList.remove('hm-hi'),2600)}}
  toast(on?'🎶 Music on — the music button at the top switches songs':'No music. Turn it on any time with the music button');
  const n=hmAskNext;hmAskNext=null;
  if(n)setTimeout(n,320);
}
/* boot calls this in place of starting the tour directly: the question comes first */
function hmGate(next){
  if(!hmNeedsAsk()){next();return}
  if(PENDING_INVITE||ROOT.classList.contains('app-open')){next();return}
  setTimeout(()=>{
    if(!hmNeedsAsk()||hmAskBlocked()){next();return}
    hmAsk(next);
  },380);
}
/* a theme with music came on later (the holiday started, or it was picked by hand) */
function hmAskLater(){
  if(!hmNeedsAsk()||hmAskBg||!READY_DONE)return;
  if(!obDone()&&!ROOT.classList.contains('ob-open'))return;   /* the boot gate handles a first visit */
  if(hmAskBlocked())return;
  hmAsk(null);
}

/* ---------- watching the launcher: theme changes, covers, the tab ---------- */
let hmSeen='';
function hmWatch(){
  const s=(curKey||'')+'|'+(hmCovered()?1:0);
  if(s===hmSeen)return;
  const th=hmSeen.split('|')[0]!==(curKey||'');
  hmSeen=s;
  if(th){HM.userPaused=false;setTimeout(hmAskLater,700)}
  hmSync();
  if(th){const sp=$('#hmSetStatus');if(sp)sp.innerHTML=hmStatusHtml()}
}
try{new MutationObserver(hmWatch).observe(ROOT,{attributes:true,attributeFilter:['class','data-theme']})}catch(_){}
document.addEventListener('visibilitychange',()=>{hmSync();if(!document.hidden)setTimeout(hmAskLater,900)});
addEventListener('pagehide',()=>{hmSave();if(HM.running){HM.running=false;hmPauseAll()}});
READY.then(()=>{hmWatch();hmSync();setInterval(()=>{if(hmNeedsAsk())hmAskLater()},3000)});
