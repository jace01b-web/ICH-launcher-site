/* ===================== PAINTED SCENES (3.6) =====================
   Sakura and New Year have a full background picture instead of a tint. Each one is
   drawn by code (nothing to download, nothing to block): one canvas holds the picture,
   painted once, and a second one on top holds whatever moves.

   VIDEO BACKGROUNDS. Put one 1080p .mp4 in bg/ (under 20 MB) and add a line to SCENE_BG:
     video  the file
     v      change this number whenever you replace the file, so nobody keeps an old small copy
     poster a tiny copy built into the page, shown while the video loads
     still  the second of the video used as the picture when nothing should move
     x      which part stays in view when the sides are cut off (0 left, .5 middle, 1 right)
   The painted scene is the backup: it shows by itself if the video can't be loaded.

   QUALITY (Settings > Themes > Background quality) is the real drawing resolution:
   1080p, 720p, 480p, or Still (720p, nothing moves). Auto starts from what the computer
   looks like and steps down by itself if frames come in slowly. There is only one video
   file, the 1080p one. For 720p and 480p the browser makes its own smaller copy of it the
   first time (about ten seconds, in the background, while the big one plays), keeps it, and
   plays that from then on, without downloading the big one again.                      */
const SCENE_BG={
  sakura:{video:'bg/sakura.mp4',v:1,poster:window.__SAKPOSTER,still:5.3,x:.6}
};
const sceneBg=k=>SCENE_BG[k]||null;
const SCENES={};
const BGQ=[['auto','Auto'],['1080','1080p'],['720','720p'],['480','480p'],['still','Still']];
const bgQual=()=>{const v=String(store.get('bgq','auto'));return BGQ.some(q=>q[0]===v)?v:'auto'};
const SC={k:null,def:null,box:null,bg:null,fx:null,vid:null,W:0,H:1000,q:0,raf:0,last:0,seen:0,gaps:[],S:null,rt:0,iw:0,ih:0};

function scRand(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const scCv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
function scLin(c,x0,y0,x1,y1,st){const g=c.createLinearGradient(x0,y0,x1,y1);st.forEach(([o,k])=>g.addColorStop(o,k));return g}
function scGlow(c,x,y,r,col,al,sy){
  c.save();c.translate(x,y);c.scale(1,sy||1);const g=c.createRadialGradient(0,0,0,0,0,r);
  g.addColorStop(0,'rgba('+col+','+al+')');g.addColorStop(.35,'rgba('+col+','+al*.45+')');g.addColorStop(1,'rgba('+col+',0)');
  c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore();
}

/* the resolution in use now, and whether things move */
function scAuto(){
  const s=+store.get('bgq.auto',0);if(s)return s;
  return (navigator.hardwareConcurrency||4)<=4||(navigator.deviceMemory||8)<=4||innerWidth<700?720:1080;
}
const scRes=()=>{const q=bgQual();return q==='auto'?scAuto():q==='still'?720:+q};
const scMoves=()=>bgQual()!=='still'&&effects()!=='off';

/* what decoPaint puts in #deco for a theme with a scene */
const sceneHtml=k=>'<div class="sc" id="sc" data-sc="'+k+'"><canvas class="sc-bg"></canvas><canvas class="sc-fx"></canvas><i class="sc-veil"></i></div>';
function sceneStop(){cancelAnimationFrame(SC.raf);SC.raf=0;SC.k=null;SC.def=null;SC.S=null;if(SC.vid){try{SC.vid.pause();SC.vid.removeAttribute('src');SC.vid.load()}catch(_){}SC.vid.remove();SC.vid=null}}
function sceneStart(){
  const box=$('#sc');sceneStop();ROOT.classList.toggle('has-scene',!!box);if(!box)return;
  SC.k=box.dataset.sc;SC.media=sceneBg(SC.k);SC.def=SCENES[SC.k];SC.box=box;SC.bg=$('.sc-bg',box);SC.fx=$('.sc-fx',box);
  sceneBuild();sceneMedia();
}
function sceneBuild(){
  if(!SC.def)return;
  const vw=Math.max(1,innerWidth),vh=Math.max(1,innerHeight),dpr=Math.min(devicePixelRatio||1,2);
  SC.iw=vw;SC.ih=vh;SC.q=scRes();
  const h=Math.min(SC.q,Math.round(vh*dpr)),k=h/vh;
  SC.W=1000*vw/vh;
  SC.bg.width=SC.fx.width=Math.round(vw*k);SC.bg.height=SC.fx.height=h;
  const c=SC.bg.getContext('2d');c.setTransform(h/1000,0,0,h/1000,0,0);
  if(SC.media){c.fillStyle='#0d0f22';c.fillRect(0,0,SC.W,1000);if(!scVidDraw())scPoster(SC.k)}
  else SC.def.paint(c,SC.W,h);
  const lv=(SC.q>=1080?1:SC.q>=720?.7:.4)*(effects()==='subtle'?.55:1);
  SC.S=SC.def.init(SC.W,h/1000,lv);
  const x=SC.fx.getContext('2d');SC.ctx=x;
  cancelAnimationFrame(SC.raf);SC.raf=0;SC.gaps=[];
  if(scMoves())sceneWake();
  else{for(let i=0;i<(SC.def.still||1);i++)sceneDraw(1/30,i/30)}       /* one good frame, then nothing */
}
function sceneDraw(dt,t){
  const x=SC.ctx,s=SC.fx.height/1000;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,SC.fx.width,SC.fx.height);x.setTransform(s,0,0,s,0,0);
  if(!SC.media)SC.def.frame(x,SC.S,dt,t,SC.W);
}
const scPaused=()=>document.hidden||['covered','app-open','os-mode'].some(c=>ROOT.classList.contains(c));
function sceneWake(){
  if(!SC.def||SC.raf||!scMoves()||scPaused())return;
  SC.last=SC.seen=performance.now();SC.gaps=[];SC.raf=requestAnimationFrame(sceneFrame);
  if(SC.vid)SC.vid.play().catch(()=>{});
}
function sceneFrame(t){
  if(!SC.def||scPaused()){SC.raf=0;if(SC.vid)SC.vid.pause();return}
  SC.raf=requestAnimationFrame(sceneFrame);
  const gap=t-SC.seen;SC.seen=t;if(gap>0&&gap<400)SC.gaps.push(gap);
  if(SC.gaps.length>=150){sceneJudge();if(!SC.raf)return}
  if(t-SC.last<(SC.media?250:31))return;                                    /* 30 a second is plenty behind glass */
  const dt=Math.min((t-SC.last)/1000,.06);SC.last=t;
  sceneDraw(dt,t/1000);
}
/* Auto only: slow frames for a few seconds drop one step, and the step is remembered */
function sceneJudge(){
  const g=SC.gaps.sort((a,b)=>a-b),med=g[g.length>>1];SC.gaps=[];
  if(bgQual()!=='auto'||med<30||SC.q<=480||ROOT.classList.contains('booting'))return;
  store.set('bgq.auto',SC.q>=1080?720:480);sceneBuild();sceneMedia();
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
  const small=q<1080&&scMoves()?await scSaved(m,q):null;
  if(SC.media!==m||SC.q!==q)return;
  const want=small?q:1080;
  if(SC.vid&&SC.vid._q===want)sceneVid();else scVideo(m,small?[small]:scUrls(m.video),want);
  if(q<1080&&!small&&scMoves())SC.mk=setTimeout(()=>scShrink(m,q).catch(()=>{}),2500);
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
/* once you scroll into the page the picture dims, so section titles stay easy to read */
addEventListener('scroll',()=>{ROOT.classList.toggle('sc-down',scrollY>140)},{passive:true});
