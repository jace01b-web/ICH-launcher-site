/* ===================== BACKGROUND SCENES (3.6) =====================
   Sakura, Rain, Ocean, Valentine's and New Year have a full background instead of a tint.
   The painted ones are drawn by code (nothing to download, nothing to block): one canvas
   holds the picture, painted once, and a second one on top holds whatever moves.

   VIDEO BACKGROUNDS. Put one 1080p .mp4 in bg/ (under 20 MB) and add a line to SCENE_BG
   (a theme with no painted scene also needs a line in SC_PLAIN):
     video  the file
     v      change this number whenever you replace the file, so nobody keeps an old small copy
     poster a tiny copy built into the page, shown while the video loads
     still  the second of the video used as the picture when nothing should move
     x      which part stays in view when the sides are cut off (0 left, .5 middle, 1 right)
   The painted scene (or the small picture) is the backup: it shows by itself if the video can't be loaded.

   QUALITY (Settings > Themes > Background quality) is the real drawing resolution:
   1080p, 720p, 480p, or Still (720p, nothing moves). Auto starts from what the computer
   looks like, and turns itself down if frames come in slowly. There is only one video
   file, the 1080p one. For 720p and 480p the browser makes its own smaller copy of it the
   first time (about ten seconds, in the background, while the big one plays), keeps it, and
   plays that from then on, without downloading the big one again.                      */
const SCENE_BG={
  sakura:{video:'bg/sakura.mp4',v:1,poster:window.__BGPOSTERS.sakura,still:5.3,x:.6},
  rain:{video:'bg/rain.mp4',v:1,poster:window.__BGPOSTERS.rain,still:3,x:.35},
  ocean:{video:'bg/ocean.mp4',v:1,poster:window.__BGPOSTERS.ocean,still:6,x:.5},
  valentine:{video:'bg/valentine.mp4',v:1,poster:window.__BGPOSTERS.valentine,still:6,x:.6}
};
const sceneBg=k=>SCENE_BG[k]||null;
const SCENES={};
/* Themes that are only a video. Their backup is the same small picture, over the theme's own colours. */
const SC_PLAIN={rain:'#07080d',ocean:'#1c0d1f',valentine:'#e77b98'},scPlainIm={};
Object.keys(SC_PLAIN).forEach(k=>{SCENES[k]={
  paint(c,W){
    c.fillStyle=SC_PLAIN[k];c.fillRect(0,0,W,1000);
    const m=SCENE_BG[k],put=im=>{const r=Math.max(W/im.naturalWidth,1000/im.naturalHeight),w=im.naturalWidth*r,h=im.naturalHeight*r;c.drawImage(im,(W-w)*m.x,(1000-h)/2,w,h)};
    let im=scPlainIm[k];if(im&&im.complete&&im.naturalWidth){put(im);return}
    im=scPlainIm[k]=new Image();im.onload=()=>{if(SC.k===k&&!SC.media&&SC.W===W)put(im)};im.src=m.poster;
  },
  init:()=>({}),frame(){}
}});
const BGQ=[['auto','Auto'],['1080','1080p'],['720','720p'],['480','480p'],['still','Still']];
const bgQual=()=>{const v=String(store.get('bgq','auto'));return BGQ.some(q=>q[0]===v)?v:'auto'};
const SC={k:null,def:null,box:null,bg:null,fx:null,vid:null,W:0,H:1000,q:0,raf:0,last:0,seen:0,gaps:[],S:null,rt:0,iw:0,ih:0};

function scRand(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const scCv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
function scLin(c,x0,y0,x1,y1,st){const g=c.createLinearGradient(x0,y0,x1,y1);st.forEach(([o,k])=>g.addColorStop(o,k));return g}
/* while a scene is moving, a glow is one small picture per colour, made once and stretched to size:
   building a new gradient for every light on every frame was most of New Year's work */
const scGlowPic={};
function scGlow(c,x,y,r,col,al,sy){
  if(SC.live){
    let p=scGlowPic[col];if(!p){SC.live=false;p=scGlowPic[col]=scCv(96,96);scGlow(p.getContext('2d'),48,48,48,col,1);SC.live=true}
    const ga=c.globalAlpha;c.globalAlpha=Math.max(0,Math.min(1,ga*al));c.drawImage(p,x-r,y-r*(sy||1),r*2,r*2*(sy||1));c.globalAlpha=ga;return;
  }
  c.save();c.translate(x,y);c.scale(1,sy||1);const g=c.createRadialGradient(0,0,0,0,0,r);
  g.addColorStop(0,'rgba('+col+','+al+')');g.addColorStop(.35,'rgba('+col+','+al*.45+')');g.addColorStop(1,'rgba('+col+',0)');
  c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore();
}

/* the resolution in use now, and whether things move */
/* Auto. A video always plays as it is: a graphics chip does that for almost nothing, while making a smaller
   copy is hard work for a slow computer. If it still can't keep up, the picture stands still. New Year is
   drawn live, so it goes down in steps first. 1 means "standing still"; what was found out is remembered. */
const scAutoKey=()=>sceneBg(SC.k)?'bgq.video':'bgq.auto';
function scAuto(){
  const s=+store.get(scAutoKey(),0);if(s)return s;
  return !sceneBg(SC.k)&&((navigator.hardwareConcurrency||4)<=4||(navigator.deviceMemory||8)<=4||innerWidth<700)?480:1080;
}
const scRes=()=>{const q=bgQual();if(q==='auto'){const a=scAuto();return a===1?480:a}return q==='still'?720:+q};
const scStill=()=>bgQual()==='still'||(bgQual()==='auto'&&scAuto()===1);
const scMoves=()=>!scStill()&&effects()!=='off';

/* what decoPaint puts in #deco for a theme with a scene */
const sceneHtml=k=>'<div class="sc" id="sc" data-sc="'+k+'"><canvas class="sc-bg"></canvas><canvas class="sc-fx"></canvas><canvas class="sc-mo"></canvas><canvas class="sc-mo"></canvas><i class="sc-veil"></i><i class="sc-dim"></i></div>';
function sceneStop(){cancelAnimationFrame(SC.raf);SC.raf=0;SC.k=null;SC.def=null;SC.S=null;if(SC.vid){try{SC.vid.pause();SC.vid.removeAttribute('src');SC.vid.load()}catch(_){}SC.vid.remove();SC.vid=null}}
function sceneStart(){
  const box=$('#sc');sceneStop();ROOT.classList.toggle('has-scene',!!box);if(!box)return;
  SC.k=box.dataset.sc;SC.media=sceneBg(SC.k);SC.def=SCENES[SC.k];SC.box=box;SC.bg=$('.sc-bg',box);SC.fx=$('.sc-fx',box);
  sceneBuild();sceneMedia();scRoll();
}
function sceneBuild(){
  if(!SC.def)return;
  const vw=Math.max(1,innerWidth),vh=Math.max(1,innerHeight),dpr=Math.min(devicePixelRatio||1,2);
  SC.iw=vw;SC.ih=vh;SC.q=scRes();
  const h=Math.min(SC.q,Math.round(vh*dpr)),k=h/vh;
  SC.W=1000*vw/vh;
  /* on Auto the picture itself stays sharp (it is painted once); only what moves gets the lower resolution */
  const hb=bgQual()==='auto'?Math.min(Math.max(SC.q,720),Math.round(vh*dpr)):h;
  SC.fx.width=Math.round(vw*k);SC.fx.height=h;SC.bg.width=Math.round(vw*hb/vh);SC.bg.height=hb;
  const c=SC.bg.getContext('2d');c.setTransform(hb/1000,0,0,hb/1000,0,0);
  if(SC.media){c.fillStyle='#0d0f22';c.fillRect(0,0,SC.W,1000);if(!scVidDraw())scPoster(SC.k)}
  else SC.def.paint(c,SC.W,hb);
  const lv=(SC.q>=1080?1:SC.q>=720?.7:.4)*(effects()==='subtle'?.55:1);
  SC.S=SC.def.init(SC.W,h/1000,lv);
  const x=SC.fx.getContext('2d');SC.ctx=x;
  cancelAnimationFrame(SC.raf);SC.raf=0;SC.gaps=[];SC.calm=false;SC.good=0;
  if(scMoves())sceneWake();
  else{for(let i=0;i<(SC.def.still||1);i++)sceneDraw(1/30,i/30)}       /* one good frame, then nothing */
}
function sceneDraw(dt,t){
  const x=SC.ctx,s=SC.fx.height/1000;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,SC.fx.width,SC.fx.height);x.setTransform(s,0,0,s,0,0);
  if(!SC.media){SC.live=true;try{SC.def.frame(x,SC.S,dt,t,SC.W)}finally{SC.live=false}}
}
/* ---- scrolling: the picture slows down until it stands still ----
   Scroll away from the top and it runs slower and slower; about half a screen down it stops. Scroll back and it picks
   up again. SCR.r is the speed now, 1 to 0.
   A video only has 24 to 30 pictures a second, so played slowly it turns into a slide show. So while it is slow every
   new picture is faded in over the last one for exactly as long as it takes the next to arrive, which the eye sees as
   smooth slow motion. Two canvases take turns (scMoFrame). Themes that are drawn live just draw slower.
   It is also the most work the launcher ever asks for, so it watches itself: if frames start arriving late, the
   blending stops for good on that computer and the video simply slows down and stops a little sooner. */
const SCR={r:1,to:1,raf:0,last:0,time:0,set:0};
const scKeep=()=>store.get('bgScroll','slow')==='keep';
function scRoll(){
  const p=Math.min(1,Math.max(0,(scrollY-10)/520));SCR.to=scKeep()?1:(1-p)*(1-p*(MO.low?1:.45));if(SCR.to<.02)SCR.to=0;SCR.p=p;
  if(!SCR.raf){SCR.last=performance.now();SCR.raf=requestAnimationFrame(scEase)}
}
function scEase(t){
  const dt=Math.min(.05,(t-SCR.last)/1000);SCR.last=t;
  if(MO.on&&dt<.05){MO.gaps.push(dt);if(MO.gaps.length>=9){const g=MO.gaps.sort((a,b)=>a-b),late=g[6]>.024;MO.gaps=[];if(late){scMoOff();MO.low=true;store.set('mo.low',true)}}}
  SCR.r+=(SCR.to-SCR.r)*(1-Math.exp(-dt*7));if(Math.abs(SCR.to-SCR.r)<.006)SCR.r=SCR.to;
  scSpeed(t);
  SCR.raf=SCR.r===SCR.to?0:requestAnimationFrame(scEase);
}
function scSpeed(t){
  const v=SC.vid,stop=SCR.r===0;
  if(SC.box&&SC.box.isConnected){const d=$('.sc-dim',SC.box);if(d)d.style.opacity=(SCR.p*.85).toFixed(3)}
  if(v&&(t-SCR.set>70||SCR.r===SCR.to)){
    SCR.set=t;const want=Math.max(.0625,Math.round(SCR.r*50)/50);
    if(Math.abs(v.playbackRate-want)>.005)try{v.playbackRate=want}catch(_){}
    if(SCR.r<.97&&!stop)scMoOn(v);else if(SCR.r>=.97)scMoOff();
  }
  if(ROOT.classList.contains('sc-stop')!==stop){ROOT.classList.toggle('sc-stop',stop);if(!stop)fxWake()}
}
const MO={on:false,v:null,i:0,media:0,box:null,gaps:[],low:store.get('mo.low',false)===true};
function scMoOn(v){
  if(MO.low||(MO.on&&MO.v===v&&MO.box===SC.box)||!v.requestVideoFrameCallback||!SC.box)return;
  MO.on=true;MO.v=v;MO.box=SC.box;MO.media=0;
  v.requestVideoFrameCallback(scMoFrame);
}
function scMoFrame(_,m){
  const v=MO.v;if(!MO.on||SC.vid!==v||MO.box!==SC.box)return;
  const cv=$$('.sc-mo',SC.box),c=cv[MO.i=1-MO.i],b=cv[1-MO.i];if(!c)return;
  const gap=Math.min(.1,Math.max(.016,MO.media?m.mediaTime-MO.media:.034));MO.media=m.mediaTime;
  const w=Math.min(960,v.videoWidth),h=Math.round(w*v.videoHeight/v.videoWidth);if(c.width!==w||c.height!==h){c.width=w;c.height=h}
  c.style.objectPosition=v.style.objectPosition;c.getContext('2d',{alpha:false}).drawImage(v,0,0,w,h);
  c.style.zIndex=2;b.style.zIndex=1;c.style.opacity=1;
  c.getAnimations().forEach(a=>a.cancel());
  c.animate([{opacity:0},{opacity:1}],{duration:Math.min(900,gap/Math.max(.06,v.playbackRate)*1000)});
  v.requestVideoFrameCallback(scMoFrame);
}
function scMoOff(){
  if(!MO.on)return;MO.on=false;
  if(MO.box)$$('.sc-mo',MO.box).forEach(c=>{c.style.opacity=0;c.animate([{opacity:1},{opacity:0}],{duration:320})});
}
const scPaused=()=>document.hidden||['covered','app-open','sc-stop','intro-film'].some(c=>ROOT.classList.contains(c));
function sceneWake(){
  if(!SC.def||!scMoves())return;
  if(scPaused()){if(SC.vid&&!SC.vid.paused)SC.vid.pause();return}
  if(SC.vid&&SC.vid.paused&&SC.vid.isConnected)SC.vid.play().catch(()=>{});
  if(SC.raf||SC.calm)return;
  SC.last=SC.seen=performance.now();SC.gaps=[];SC.raf=requestAnimationFrame(sceneFrame);
}
function sceneFrame(t){
  if(!SC.def||scPaused()){SC.raf=0;if(SC.vid)SC.vid.pause();return}
  SC.raf=requestAnimationFrame(sceneFrame);
  const gap=t-SC.seen;SC.seen=t;if(gap>0&&gap<400)SC.gaps.push(gap);
  if(SC.gaps.length>=(SC.media?60:90)){sceneJudge();if(!SC.raf||SC.calm)return}
  if(SC.media||!pace(SC,t,bgQual()==='auto'&&store.get('fps.low',false)===true?30:0))return;
  const dt=Math.min((t-SC.last)/1000,.06)*SCR.r;SC.last=t;SCR.time+=dt;
  sceneDraw(dt,SCR.time);
}
/* Auto only: slow frames for a few seconds drop one step, and the step is remembered */
function sceneJudge(){
  const g=SC.gaps.sort((a,b)=>a-b),med=g[g.length>>1];SC.gaps=[];
  if(bgQual()!=='auto'||ROOT.classList.contains('booting'))return;
  if(med<(SC.media||fpsCap()===30?30:22)){
    /* a video needs nobody watching it once it is known to run well */
    if(SC.media&&++SC.good>=3){SC.calm=true;cancelAnimationFrame(SC.raf);SC.raf=0}
    return;
  }
  /* step by step: a lower resolution, then 30 frames a second, then a still picture */
  if(!SC.media&&SC.q<=480&&store.get('fps.low',false)!==true){store.set('fps.low',true);return}
  const to=SC.media||SC.q<=480?1:480;store.set(scAutoKey(),to);
  if(to===1){cancelAnimationFrame(SC.raf);SC.raf=0;if(SC.media)sceneVid();return}      /* keep the frame that is showing */
  sceneBuild();
}
/* the video from SCENE_BG */
function scCover(c,im,iw,ih){
  const W=SC.W,r=Math.max(W/iw,1000/ih),w=iw*r,h=ih*r,m=SC.media||{};
  c.drawImage(im,(W-w)*(m.x==null?.5:m.x),(1000-h)/2,w,h);
}
function scPoster(key){
  const m=SC.media;if(!m||!m.poster)return;const im=new Image();
  im.onload=()=>{if(SC.k===key&&SC.media===m&&!scVidReady())scCover(SC.bg.getContext('2d'),im,im.naturalWidth,im.naturalHeight)};im.src=m.poster;
}
const scVidReady=()=>!!SC.vid&&SC.vid.readyState>1&&!SC.vid.seeking;
/* the still picture is one frame of the video, drawn into the canvas */
function scVidDraw(){
  if(!scVidReady()||scMoves())return false;
  scCover(SC.bg.getContext('2d'),SC.vid,SC.vid.videoWidth,SC.vid.videoHeight);return true;
}
const scUrls=f=>/^(https?|data|blob):/.test(f)?[f]:[HM_LOCAL,...HM_CDN].map(b=>b(f)).filter(Boolean);
/* nothing would load: use the painted scene instead */
function sceneFallback(m){if(SC.media===m){SC.media=null;sceneBuild()}}
/* play it or hold it, to match the settings */
function sceneVid(){
  const v=SC.vid;if(!v||v.readyState<2)return;
  if(scMoves()){if(!v.isConnected)SC.bg.after(v);requestAnimationFrame(()=>v.classList.add('on'));if(!scPaused())v.play().catch(()=>{});sceneWake()}
  else{v.classList.remove('on');v.remove();v.pause();const at=Math.min(SC.media.still||0,isFinite(v.duration)?Math.max(0,v.duration-.1):SC.media.still||0);if(Math.abs(v.currentTime-at)>.05)v.currentTime=at;else scVidDraw()}
}
function scVideo(m,list,q){
  const old=SC.vid,v=document.createElement('video');let i=0;v.className='sc-vid';v._q=q;v.muted=v.loop=v.playsInline=true;v.preload='auto';
  v.style.objectPosition=(m.x==null?50:m.x*100)+'% 50%';
  v.onerror=()=>{if(SC.vid!==v)return;if(++i<list.length)v.src=list[i];
    else if(q<1080){SC.small[scKey(m,q)]=null;scForget(m,q);scVideo(m,scUrls(m.video),1080)}
    else{v.remove();SC.vid=null;sceneFallback(m)}};
  v.onloadeddata=()=>{if(SC.vid!==v)return;sceneVid();if(old)setTimeout(()=>{old.pause();old.remove()},700)};
  v.onseeked=()=>{if(SC.vid===v)scVidDraw()};
  v.src=list[0];SC.vid=v;
}
async function sceneMedia(){
  const m=SC.media,q=SC.q;if(!m)return;
  clearTimeout(SC.mk);
  const small=q<1080&&scMoves()&&bgQual()!=='auto'?await scSaved(m,q):null;
  if(SC.media!==m||SC.q!==q)return;
  const want=small?q:1080;
  if(SC.vid&&SC.vid._q===want)sceneVid();else scVideo(m,small?[small]:scUrls(m.video),want);
  if(q<1080&&!small&&scMoves()&&bgQual()!=='auto')SC.mk=setTimeout(()=>scShrink(m,q).catch(()=>{}),2500);
}
/* ---- the smaller copies ---- */
SC.small={};
const scKey=(m,q)=>'https://launcher.bg/'+m.video+'?v='+(m.v||1)+'&q='+q;
const scForget=(m,q)=>{try{caches.open('ichl-bg').then(c=>c.delete(scKey(m,q))).catch(()=>{})}catch(_){}};
async function scSaved(m,q){
  const k=scKey(m,q);if(SC.small[k])return SC.small[k];
  try{const r=await(await caches.open('ichl-bg')).match(k);if(r)return SC.small[k]=URL.createObjectURL(await r.blob())}catch(_){}
  return null;
}
async function scShrink(m,q){
  if(SC.making||!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream)return;
  const type=['video/webm;codecs=vp8','video/webm','video/mp4'].find(t=>MediaRecorder.isTypeSupported(t));if(!type)return;
  SC.making=true;let src='',v=null,iv=0;
  const live=()=>SC.media===m&&SC.q===q&&scMoves()&&!scPaused();
  try{
    let b=null;for(const u of scUrls(m.video)){try{const r=await fetch(u);if(r.ok){b=await r.blob();break}}catch(_){}}
    if(!b||!live())return;
    v=document.createElement('video');v.muted=v.playsInline=true;v.preload='auto';v.src=src=URL.createObjectURL(b);
    await new Promise((ok,no)=>{v.oncanplaythrough=ok;v.onerror=no;setTimeout(no,15000)});
    const fps=q<=480?20:30,cv=scCv(Math.round(v.videoWidth*q/v.videoHeight/2)*2,q),c=cv.getContext('2d',{alpha:false}),bits=[];
    const draw=()=>c.drawImage(v,0,0,cv.width,cv.height);draw();
    const rec=new MediaRecorder(cv.captureStream(fps),{mimeType:type,videoBitsPerSecond:q<=480?1.5e6:3.2e6});
    rec.ondataavailable=e=>{if(e.data.size)bits.push(e.data)};
    const done=new Promise(ok=>{rec.onstop=ok});let whole=false;
    await v.play();rec.start();
    /* stop early, and keep nothing, if they leave or change the setting half way through */
    await new Promise(ok=>{v.onended=()=>{whole=true;ok()};iv=setInterval(()=>{if(live())draw();else ok()},1000/fps)});
    clearInterval(iv);rec.stop();await done;
    if(!whole||!bits.length)return;
    const out=new Blob(bits,{type:type.split(';')[0]}),k=scKey(m,q);
    SC.small[k]=URL.createObjectURL(out);
    try{await(await caches.open('ichl-bg')).put(k,new Response(out))}catch(_){}
  }finally{SC.making=false;clearInterval(iv);if(v){v.pause();v.removeAttribute('src')}if(src)URL.revokeObjectURL(src)}
  if(live())sceneMedia();else if(SC.media)SC.mk=setTimeout(sceneMedia,1000);
}
/* after a setting changes */
function sceneRefresh(){if(SC.def){SC.media=sceneBg(SC.k);if(!SC.media)sceneStart();else{sceneBuild();sceneMedia()}}}
/* a small picture of the scene for its theme card, drawn by the same code */
const scThumbs={};
function sceneThumb(k){
  if(!SCENES[k])return '';
  const m=sceneBg(k);if(m&&m.poster)return m.poster;
  if(!scThumbs[k]){try{const cv=scCv(432,240),c=cv.getContext('2d');c.setTransform(.24,0,0,.24,0,0);SCENES[k].paint(c,1800,240);scThumbs[k]=cv.toDataURL('image/jpeg',.8)}catch(_){return ''}}
  return scThumbs[k];
}
/* a phone's address bar sliding away is not a resize */
addEventListener('resize',()=>{clearTimeout(SC.rt);SC.rt=setTimeout(()=>{
  if(SC.def&&(innerWidth!==SC.iw||Math.abs(innerHeight-SC.ih)>130))sceneBuild()},180)},{passive:true});
document.addEventListener('visibilitychange',sceneWake);
new MutationObserver(sceneWake).observe(ROOT,{attributes:true,attributeFilter:['class']});
addEventListener('scroll',scRoll,{passive:true});
